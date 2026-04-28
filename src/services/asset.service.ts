import { supabase } from "@/integrations/supabase/client";
import { encryptData, decryptData } from "./crypto";

export interface Asset {
  id: string;
  type: string;
  label: string;
  estimatedValue: string;
  details: string;
  updatedAt: string;
}

type AssetRow = {
  id: string;
  userId: string;
  name: string;
  type: string;
  notes: string | null;
  estimatedValue: string | null;
  currency: string | null;
  createdAt: string;
  updatedAt: string;
};

const decryptAsset = async (row: AssetRow, key: CryptoKey): Promise<Asset> => {
  let details = "";
  if (row.notes) {
    try {
      const encryptedObj = JSON.parse(row.notes);
      if (encryptedObj.cipher && encryptedObj.iv) {
        details = await decryptData(encryptedObj.cipher, encryptedObj.iv, key);
      } else {
        details = row.notes;
      }
    } catch {
      details = row.notes;
    }
  }

  return {
    id: row.id,
    type: row.type,
    label: row.name,
    estimatedValue: row.estimatedValue ?? "",
    details,
    updatedAt: row.updatedAt,
  };
};

export const assetService = {
  getAll: async (key: CryptoKey): Promise<Asset[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    
    const { data, error } = await supabase.from("Asset").select("*").eq("userId", user.id).order("createdAt", { ascending: true }).returns<AssetRow[]>();
    if (error) throw error;
    
    return Promise.all((data ?? []).map(row => decryptAsset(row, key)));
  },
  
  addAsset: async (key: CryptoKey, asset: { type: string; label: string; estimatedValue?: string; details?: string }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    
    let encryptedNotes = "";
    if (asset.details) {
      const { cipherText, iv } = await encryptData(asset.details, key);
      encryptedNotes = JSON.stringify({ cipher: cipherText, iv });
    }
    
    const { error } = await supabase.from("Asset").insert({
      userId: user.id,
      type: asset.type,
      name: asset.label,
      estimatedValue: asset.estimatedValue || "",
      notes: encryptedNotes,
    });
    if (error) throw error;
  },
  
  deleteAsset: async (id: string) => {
    const { error } = await supabase.from("Asset").delete().eq("id", id);
    if (error) throw error;
  },
};
