import { supabase } from "@/integrations/supabase/client";

export interface CheckinData {
  lastCheckin: string | null;
  nextCheckin: string | null;
}

export const checkinService = {
  get: async (): Promise<CheckinData> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { lastCheckin: null, nextCheckin: null };

      // We use maybeSingle to prevent errors if the row doesn't exist yet
      const { data, error } = await supabase.from("CheckinData").select("*").eq("userId", user.id).maybeSingle();
      
      // If table doesn't exist yet (PGRST205), fallback to local storage temporarily
      if (error && error.code === "PGRST205") {
        const val = localStorage.getItem(`afterme_checkin_${user.id}`);
        if (val) return JSON.parse(val);
        return { lastCheckin: null, nextCheckin: null };
      }
      
      if (error) throw error;
      
      return data ? { lastCheckin: data.lastCheckin, nextCheckin: data.nextCheckin } : { lastCheckin: null, nextCheckin: null };
    } catch {
      return { lastCheckin: null, nextCheckin: null };
    }
  },
  
  confirm: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const n = new Date();
    const next = new Date(n);
    next.setDate(next.getDate() + 365);
    
    const { data: existing, error: fetchError } = await supabase.from("CheckinData").select("id").eq("userId", user.id).maybeSingle();
    
    if (fetchError && fetchError.code === "PGRST205") {
      // Fallback if table not created
      const data = { lastCheckin: n.toISOString(), nextCheckin: next.toISOString() };
      localStorage.setItem(`afterme_checkin_${user.id}`, JSON.stringify(data));
      return data;
    }

    if (existing) {
      await supabase.from("CheckinData").update({ lastCheckin: n.toISOString(), nextCheckin: next.toISOString() }).eq("userId", user.id);
    } else {
      await supabase.from("CheckinData").insert({ userId: user.id, lastCheckin: n.toISOString(), nextCheckin: next.toISOString() });
    }
    
    return { lastCheckin: n.toISOString(), nextCheckin: next.toISOString() };
  },
};
