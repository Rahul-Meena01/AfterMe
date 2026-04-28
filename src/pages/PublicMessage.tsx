import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { messageService, type SealedMessage } from "@/services";
import { toast } from "sonner";

// We need to type the raw row correctly for this file
type SealedMessageRow = {
  id: string;
  userId: string;
  subject: string | null;
  content: string | null;
  createdAt: string;
  updatedAt: string;
};

const PublicMessage = () => {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rawMessage, setRawMessage] = useState<SealedMessageRow | null>(null);
  const [password, setPassword] = useState("");
  const [decrypting, setDecrypting] = useState(false);
  const [decryptedMessage, setDecryptedMessage] = useState<SealedMessage | null>(null);

  useEffect(() => {
    const fetchMessage = async () => {
      if (!id) return;
      try {
        const msg = await messageService.getPublicMessage(id);
        setRawMessage(msg);
      } catch (err) {
        setError("This message does not exist or has not been delivered yet.");
        console.error(err);
      }
      setLoading(false);
    };
    fetchMessage();
  }, [id]);

  const handleDecrypt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawMessage || !password.trim()) return;
    
    setDecrypting(true);
    try {
      const decrypted = await messageService.decryptPublicMessage(rawMessage, password);
      // If decryption fails, the subtle crypto API will throw a DOMException
      setDecryptedMessage(decrypted);
      toast.success("Message decrypted successfully.");
    } catch (err) {
      toast.error("Incorrect decryption key. Access denied.");
    }
    setDecrypting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground text-[14px]">Locating secure message...</p>
      </div>
    );
  }

  if (error || !rawMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md w-full afterme-card text-center py-12">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h1 className="font-heading text-xl text-foreground mb-2">Message Unavailable</h1>
          <p className="text-[14px] text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div 
        className="max-w-xl w-full afterme-card p-8 relative overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent-amber to-accent-rose"></div>
        
        {!decryptedMessage ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
              <Lock className="w-6 h-6 text-foreground" />
            </div>
            <h1 className="font-heading text-2xl text-foreground mb-2">Sealed Message</h1>
            <p className="text-[14px] text-muted-foreground mb-8 leading-relaxed">
              You have been sent a secure, encrypted message. <br />
              Please enter the decryption key provided to you by the sender.
            </p>
            
            <form onSubmit={handleDecrypt} className="max-w-sm mx-auto space-y-4">
              <Input 
                type="password" 
                placeholder="Enter decryption key" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="text-center"
                required
              />
              <Button type="submit" className="w-full" disabled={decrypting}>
                {decrypting ? "Decrypting..." : "Decrypt & Read"}
              </Button>
            </form>
            <p className="text-[12px] text-muted-foreground mt-8">
              Secured by AfterMe Zero-Knowledge Encryption
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-8 pb-6 border-b border-border">
              <div className="w-10 h-10 bg-accent-green-light rounded-full flex items-center justify-center">
                <Unlock className="w-5 h-5 text-accent-green" />
              </div>
              <div>
                <h1 className="font-heading text-xl text-foreground">Message to {decryptedMessage.toName}</h1>
                <p className="text-[13px] text-muted-foreground">
                  Written on {new Date(decryptedMessage.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <p className="text-[15px] leading-relaxed text-foreground whitespace-pre-wrap">
                {decryptedMessage.body}
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default PublicMessage;
