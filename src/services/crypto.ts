// src/services/crypto.ts
export const deriveKey = async (password: string, saltInput: string | Uint8Array): Promise<CryptoKey> => {
  const enc = new TextEncoder();
  
  // Use a strong random salt (Uint8Array) or fallback to predictable string
  const salt = typeof saltInput === "string" ? enc.encode(saltInput) : saltInput;
  
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 210000,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
};

export const encryptData = async (text: string, key: CryptoKey): Promise<{ cipherText: string, iv: string }> => {
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder();
  const encrypted = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv },
    key,
    enc.encode(text)
  );
  
  // Convert ArrayBuffer to base64 for storage
  const cipherText = btoa(String.fromCharCode(...new Uint8Array(encrypted)));
  const ivBase64 = btoa(String.fromCharCode(...iv));
  
  return { cipherText, iv: ivBase64 };
};

export const decryptData = async (cipherTextBase64: string, ivBase64: string, key: CryptoKey): Promise<string> => {
  try {
    const cipherText = new Uint8Array(atob(cipherTextBase64).split("").map(c => c.charCodeAt(0)));
    const iv = new Uint8Array(atob(ivBase64).split("").map(c => c.charCodeAt(0)));
    
    const decrypted = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv },
      key,
      cipherText
    );
    return new TextDecoder().decode(decrypted);
  } catch (error) {
    console.error("Decryption failed. Incorrect key or corrupted data.", error);
    return "[DECRYPTION FAILED]";
  }
};

