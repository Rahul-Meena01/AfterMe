/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { deriveKey } from "@/services/crypto";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock } from "lucide-react";

interface CryptoContextType {
  encryptionKey: CryptoKey | null;
  setEncryptionKey: (key: CryptoKey | null) => void;
  lockVault: () => void;
}

const CryptoContext = createContext<CryptoContextType | undefined>(undefined);

export const CryptoProvider = ({ children }: { children: ReactNode }) => {
  const [encryptionKey, setEncryptionKey] = useState<CryptoKey | null>(null);
  const { user } = useAuth();
  
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [unlocking, setUnlocking] = useState(false);

  const lockVault = () => setEncryptionKey(null);

  // Auto-lockout after 5 minutes of inactivity
  useEffect(() => {
    if (!user || !encryptionKey) return;

    let timeout: NodeJS.Timeout;
    const INACTIVITY_LIMIT = 5 * 60 * 1000; // 5 minutes

    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        lockVault();
      }, INACTIVITY_LIMIT);
    };

    // Initialize timer
    resetTimer();

    // Listen for activity
    const events = ["mousedown", "mousemove", "keydown", "scroll", "touchstart"];
    events.forEach((event) => document.addEventListener(event, resetTimer, true));

    return () => {
      clearTimeout(timeout);
      events.forEach((event) => document.removeEventListener(event, resetTimer, true));
    };
  }, [user, encryptionKey]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setUnlocking(true);
    setError("");
    try {
      const saltStr = user.user_metadata?.encryption_salt;
      const salt = saltStr 
        ? new Uint8Array(atob(saltStr).split("").map(c => c.charCodeAt(0))) 
        : user.id; // Fallback to userId for old accounts

      const key = await deriveKey(password, salt);
      setEncryptionKey(key);
      setPassword("");
    } catch (err) {
      setError("Failed to unlock vault. Incorrect password.");
    } finally {
      setUnlocking(false);
    }
  };

  // If user is logged in but key is not in memory, prompt for password
  if (user && !encryptionKey) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-border p-8 rounded-xl shadow-sm text-center">
          <div className="w-12 h-12 bg-accent-green/10 text-accent-green rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-heading mb-2">Vault Locked</h2>
          <p className="text-muted-foreground text-[14px] mb-6">
            For your security, your encryption key is never saved. Please enter your master password to decrypt your vault.
          </p>
          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <Input 
                type="password" 
                placeholder="Master Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
              />
              {error && <p className="text-destructive text-[12px] mt-2 text-left">{error}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={unlocking || !password}>
              {unlocking ? "Decrypting..." : "Unlock Vault"}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <CryptoContext.Provider value={{ encryptionKey, setEncryptionKey, lockVault }}>
      {children}
    </CryptoContext.Provider>
  );
};

export const useCrypto = () => {
  const context = useContext(CryptoContext);
  if (context === undefined) {
    throw new Error("useCrypto must be used within a CryptoProvider");
  }
  return context;
};

export const useEncryptionKey = (): CryptoKey => {
  const { encryptionKey } = useCrypto();
  if (!encryptionKey) {
    throw new Error("Encryption key is not available. Vault is locked.");
  }
  return encryptionKey;
};
