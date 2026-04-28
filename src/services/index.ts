import { vaultService } from "./vault.service";
import { peopleService } from "./people.service";
import { messageService } from "./message.service";
import { assetService } from "./asset.service";

export const calculateCompleteness = async (key: CryptoKey): Promise<{ score: number; missing: string[] }> => {
  const [people, vault, messages, assets] = await Promise.all([
    peopleService.getAll(),
    vaultService.getItems(key),
    messageService.getAll(key),
    assetService.getAll(key),
  ]);
  
  const missing: string[] = [];
  let score = 0;

  if (people.some(p => p.accessLevel === "Full access")) score += 20;
  else missing.push("Add a trusted person with full access (+20%)");

  if (vault.filter(i => i.category === "insurance").length > 0) score += 15;
  else missing.push("Add an insurance policy (+15%)");

  if (vault.filter(i => i.category === "legal").length > 0) score += 15;
  else missing.push("Add a legal document (+15%)");

  if (vault.filter(i => i.category === "accounts").length > 0) score += 10;
  else missing.push("Add an account to your vault (+10%)");

  const wishes = vault.filter(i => i.category === "wishes");
  const wishText = wishes.map(w => w.notes || "").join("");
  if (wishText.length >= 200) score += 15;
  else missing.push("Write your final wishes (200+ characters) (+15%)");

  if (messages.length > 0) score += 10;
  else missing.push("Write a sealed message (+10%)");

  if (assets.length > 0) score += 10;
  else missing.push("Document an asset (+10%)");

  if (people.length >= 2) score += 5;
  else missing.push("Add a second trusted person (+5%)");

  return { score, missing };
};

export * from "./vault.service";
export * from "./people.service";
export * from "./message.service";
export * from "./asset.service";
export * from "./checkin.service";
export * from "./crypto";
