import { supabase } from "@/integrations/supabase/client";
import { encryptData, decryptData } from "./crypto";

export interface SealedMessage {
  id: string;
  toName: string;
  toEmail: string;
  body: string;
  triggerType: "death" | "date";
  triggerDate: string | null;
  status: "sealed" | "delivered";
  createdAt: string;
  userId?: string;
}

type SealedMessageRow = {
  id: string;
  userId: string;
  subject: string | null;
  content: string | null;
  createdAt: string;
  updatedAt: string;
};

const safeParse = (val: string | null) => {
  if (!val) return {};
  try { return JSON.parse(val); } catch { return {}; }
};

const decryptMessage = async (row: SealedMessageRow, key: CryptoKey): Promise<SealedMessage> => {
  const meta = safeParse(row.subject);
  
  // Note: content is stored as stringified JSON { cipher: "...", iv: "..." }
  let body = "";
  if (row.content) {
    try {
      const encryptedObj = JSON.parse(row.content);
      if (encryptedObj.cipher && encryptedObj.iv) {
        body = await decryptData(encryptedObj.cipher, encryptedObj.iv, key);
      } else {
        body = row.content; // Fallback for old base64 strings if necessary
      }
    } catch {
      body = row.content;
    }
  }

  return {
    id: row.id,
    toName: meta.toName ?? "",
    toEmail: meta.toEmail ?? "",
    body,
    triggerType: meta.triggerType ?? "death",
    triggerDate: meta.triggerDate ?? null,
    status: meta.status ?? "sealed",
    createdAt: row.createdAt,
    userId: row.userId,
  };
};

export const messageService = {
  getAll: async (key: CryptoKey): Promise<SealedMessage[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    
    const { data, error } = await supabase.from("SealedMessage").select("*").eq("userId", user.id).order("createdAt", { ascending: false }).returns<SealedMessageRow[]>();
    if (error) throw error;
    
    return Promise.all((data ?? []).map(row => decryptMessage(row, key)));
  },
  
  compose: async (
    key: CryptoKey,
    msg: { toName: string; toEmail: string; body: string; trigger: "death" | "date"; triggerDate?: string }
  ) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    
    const meta = {
      toName: msg.toName,
      toEmail: msg.toEmail,
      triggerType: msg.trigger,
      triggerDate: msg.triggerDate || null,
      status: "sealed",
      salt: user.user_metadata?.encryption_salt || null
    };
    
    const { cipherText, iv } = await encryptData(msg.body, key);
    
    const { error } = await supabase.from("SealedMessage").insert({
      userId: user.id,
      subject: JSON.stringify(meta),
      content: JSON.stringify({ cipher: cipherText, iv }),
    });
    if (error) throw error;
  },
  
  delete: async (id: string) => {
    const { error } = await supabase.from("SealedMessage").delete().eq("id", id);
    if (error) throw error;
  },
  
  getPublicMessage: async (id: string): Promise<SealedMessageRow> => {
    const { data, error } = await supabase
      .from("SealedMessage")
      .select("*")
      .eq("id", id)
      .single<SealedMessageRow>();
      
    if (error) throw error;
    if (!data) throw new Error("Message not found");
    
    const meta = safeParse(data.subject);
    if (meta.status !== "delivered") {
      throw new Error("Message not delivered");
    }
    
    return data;
  },

  decryptPublicMessage: async (row: SealedMessageRow, password: string): Promise<SealedMessage> => {
    // Derive the key using the user's password and their salt
    const meta = safeParse(row.subject);
    const saltStr = meta.salt;
    const salt = saltStr 
      ? new Uint8Array(atob(saltStr).split("").map(c => c.charCodeAt(0)))
      : row.userId; // Fallback for old messages
      
    const { deriveKey } = await import("./crypto");
    const key = await deriveKey(password, salt);
    return decryptMessage(row, key);
  }
};
