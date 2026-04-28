import { supabase } from "@/integrations/supabase/client";

export interface TrustedPerson {
  id: string;
  name: string;
  email: string;
  relationship: string;
  accessLevel: string;
  suspended: boolean;
}

type TrustedPersonRow = {
  id: string;
  userId: string;
  fullName: string | null;
  email: string;
  phone: string | null;
  status: string | null;
  createdAt: string;
  updatedAt: string;
};

const safeParse = (val: string | null) => {
  if (!val) return {};
  try { return JSON.parse(val); } catch { return {}; }
};

const toTrustedPerson = (row: TrustedPersonRow): TrustedPerson => {
  const meta = safeParse(row.status);
  return {
    id: row.id,
    name: row.fullName || "",
    email: row.email,
    relationship: meta.relationship ?? "Friend",
    accessLevel: meta.accessLevel ?? "No access",
    suspended: meta.suspended ?? false,
  };
};

export const peopleService = {
  getAll: async (): Promise<TrustedPerson[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    
    const { data, error } = await supabase.from("TrustedPerson").select("*").eq("userId", user.id).order("createdAt", { ascending: true }).returns<TrustedPersonRow[]>();
    if (error) throw error;
    return (data ?? []).map(toTrustedPerson);
  },
  
  addPerson: async (person: { name: string; email: string; relationship: string; accessLevel: string }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    
    const meta = {
      relationship: person.relationship,
      accessLevel: person.accessLevel,
      suspended: false,
    };
    
    const { error } = await supabase.from("TrustedPerson").insert({
      userId: user.id,
      fullName: person.name,
      email: person.email,
      status: JSON.stringify(meta),
    });
    if (error) throw error;
  },
  
  removePerson: async (id: string) => {
    const { error } = await supabase.from("TrustedPerson").delete().eq("id", id);
    if (error) throw error;
  },
  
  toggleSuspend: async (id: string) => {
    const { data: current, error: fetchError } = await supabase.from("TrustedPerson").select("status").eq("id", id).single();
    if (fetchError) throw fetchError;
    
    const meta = safeParse(current.status);
    meta.suspended = !meta.suspended;
    
    const { error } = await supabase.from("TrustedPerson").update({ status: JSON.stringify(meta) }).eq("id", id);
    if (error) throw error;
  },
};
