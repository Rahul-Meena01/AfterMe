import { supabase } from "@/integrations/supabase/client";
import { encryptData, decryptData } from "./crypto";

export interface VaultItem {
  id: string;
  category: string;
  label: string;
  username: string;
  password: string;
  notes: string;
  value: string;
  createdAt: string;
  updatedAt: string;
}

type VaultItemRow = {
  id: string;
  userId: string;
  title: string | null;
  category: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

const safeParse = (val: string | null) => {
  if (!val) return {};
  try { return JSON.parse(val); } catch { return {}; }
};

const decryptVaultItem = async (row: VaultItemRow, key: CryptoKey): Promise<VaultItem> => {
  const meta = safeParse(row.description);
  
  // Decrypt the fields if they exist
  const username = meta.username ? await decryptData(meta.username.cipher, meta.username.iv, key) : "";
  const password = meta.password ? await decryptData(meta.password.cipher, meta.password.iv, key) : "";
  const notes = meta.notes ? await decryptData(meta.notes.cipher, meta.notes.iv, key) : "";
  const value = meta.value ? await decryptData(meta.value.cipher, meta.value.iv, key) : "";

  return {
    id: row.id,
    category: row.category,
    label: row.title || "",
    username,
    password,
    notes,
    value,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
};

export const vaultService = {
  getItems: async (key: CryptoKey, category?: string): Promise<VaultItem[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    
    let query = supabase.from("VaultItem").select("*").eq("userId", user.id).order("createdAt", { ascending: false });
    if (category) query = query.eq("category", category);
    
    const { data, error } = await query.returns<VaultItemRow[]>();
    if (error) throw error;
    
    return Promise.all((data ?? []).map(row => decryptVaultItem(row, key)));
  },
  
  createItem: async (
    key: CryptoKey,
    data: { category: string; label: string; username?: string; password?: string; notes?: string; value?: string }
  ) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const meta: Record<string, { cipher: string; iv: string }> = {};
    
    if (data.username) {
      const { cipherText, iv } = await encryptData(data.username, key);
      meta.username = { cipher: cipherText, iv };
    }
    if (data.password) {
      const { cipherText, iv } = await encryptData(data.password, key);
      meta.password = { cipher: cipherText, iv };
    }
    if (data.notes) {
      const { cipherText, iv } = await encryptData(data.notes, key);
      meta.notes = { cipher: cipherText, iv };
    }
    if (data.value) {
      const { cipherText, iv } = await encryptData(data.value, key);
      meta.value = { cipher: cipherText, iv };
    }

    const { error } = await supabase.from("VaultItem").insert({
      userId: user.id,
      category: data.category,
      title: data.label, // title is stored in plain text so it can be queried/displayed easily
      description: JSON.stringify(meta),
    });
    
    if (error) throw error;
  },
  
  deleteItem: async (id: string) => {
    const { error } = await supabase.from("VaultItem").delete().eq("id", id);
    if (error) throw error;
  },
  
  getCategoryCounts: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    
    const { data, error } = await supabase.from("VaultItem").select("category").eq("userId", user.id).returns<Array<{ category: string }>>();
    if (error) throw error;
    
    const counts: Record<string, number> = {};
    (data || []).forEach(i => { counts[i.category] = (counts[i.category] || 0) + 1; });
    return counts;
  }
};
