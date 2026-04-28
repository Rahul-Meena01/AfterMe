import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0"

// Configure your Resend API Key in Supabase:
// supabase secrets set RESEND_API_KEY=your_key
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    console.log("Running Dead-Man's Switch Trigger Process...");

    // 1. Process Date-based triggers
    const { data: dateMessages, error: dateError } = await supabaseClient
      .from('SealedMessage')
      .select('*')
      .like('subject', '%"status":"sealed"%')
      .like('subject', '%"triggerType":"date"%');
      
    if (dateError) throw dateError;

    // 2. Process Death/Checkin-based triggers
    const today = new Date();
    const sevenDaysAgo = new Date(); sevenDaysAgo.setDate(today.getDate() - 7);
    const thirteenDaysAgo = new Date(); thirteenDaysAgo.setDate(today.getDate() - 13);
    const fourteenDaysAgo = new Date(); fourteenDaysAgo.setDate(today.getDate() - 14);

    const { data: missedCheckins, error: checkinError } = await supabaseClient
      .from('CheckinData')
      .select('userId, nextCheckin');

    if (checkinError) throw checkinError;

    const missedUserIds = [];
    const warningUserIds = []; // Needs a warning email today

    for (const checkin of missedCheckins) {
      if (!checkin.nextCheckin) continue;
      const nextDate = new Date(checkin.nextCheckin);
      
      // If they missed by 14+ days, trigger the switch
      if (nextDate < fourteenDaysAgo) {
        missedUserIds.push(checkin.userId);
      } 
      // If they missed by exactly 7 or 13 days (give or take a few hours), send a warning
      else if (
        (nextDate < sevenDaysAgo && nextDate > new Date(sevenDaysAgo.getTime() - 86400000)) ||
        (nextDate < thirteenDaysAgo && nextDate > new Date(thirteenDaysAgo.getTime() - 86400000))
      ) {
        warningUserIds.push(checkin.userId);
      }
    }

    // TODO: Send warning emails to warningUserIds by fetching their email from auth.users (requires admin privilege)
    // For now, we will just log it. A proper implementation would use admin client to get user emails.
    console.log(`Sending warnings to ${warningUserIds.length} users.`);

    
    let deathMessages = [];
    if (missedUserIds.length > 0) {
      const { data, error } = await supabaseClient
        .from('SealedMessage')
        .select('*')
        .in('userId', missedUserIds)
        .like('subject', '%"status":"sealed"%')
        .like('subject', '%"triggerType":"death"%');
        
      if (error) throw error;
      deathMessages = data || [];
    }

    const allMessagesToDeliver = [...(dateMessages || []), ...deathMessages];
    console.log(`Found ${allMessagesToDeliver.length} messages to deliver.`);

    const deliveredIds = [];

    // Process and send emails
    for (const msg of allMessagesToDeliver) {
      try {
        const subjectMeta = JSON.parse(msg.subject);
        
        // Skip if triggerDate is in the future
        if (subjectMeta.triggerType === 'date' && subjectMeta.triggerDate) {
          const triggerDate = new Date(subjectMeta.triggerDate);
          if (triggerDate > new Date()) continue;
        }

        // Send email via Resend
        if (RESEND_API_KEY) {
          const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${RESEND_API_KEY}`
            },
            body: JSON.stringify({
              from: "AfterMe <noreply@yourdomain.com>", // Replace with your verified domain
              to: [subjectMeta.toEmail],
              subject: "You have received a secure message from AfterMe",
              html: `
                <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto;">
                  <h2>A message has been unlocked for you</h2>
                  <p>Hello ${subjectMeta.toName},</p>
                  <p>A secure, encrypted message has been delivered to you via AfterMe.</p>
                  <p>To read this message, you will need the decryption key provided to you by the sender.</p>
                  <a href="https://yourdomain.com/message/${msg.id}" style="display: inline-block; padding: 12px 24px; background: #222; color: white; text-decoration: none; border-radius: 6px; margin: 16px 0;">
                    Unlock Message
                  </a>
                  <p style="font-size: 12px; color: #666;">This message is secured with zero-knowledge encryption. We cannot read its contents.</p>
                </div>
              `
            })
          });
          
          if (!res.ok) {
            console.error(`Failed to send email to ${subjectMeta.toEmail}:`, await res.text());
            continue; // Don't mark as delivered if email failed
          }
        } else {
          console.warn("RESEND_API_KEY not set. Skipping email delivery.");
        }

        // Update status to delivered
        subjectMeta.status = "delivered";
        const { error: updateError } = await supabaseClient
          .from('SealedMessage')
          .update({ subject: JSON.stringify(subjectMeta) })
          .eq('id', msg.id);

        if (updateError) throw updateError;
        deliveredIds.push(msg.id);

      } catch (err) {
        console.error(`Failed to process message ${msg.id}:`, err);
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      processed: deliveredIds.length 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
