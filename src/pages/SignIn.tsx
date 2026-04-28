import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const SignIn = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [mfaChallenge, setMfaChallenge] = useState<{ factorId: string } | null>(null);
  const [mfaCode, setMfaCode] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    if (mfaChallenge) {
      // Handle MFA Code Verification
      const challenge = await supabase.auth.mfa.challenge({ factorId: mfaChallenge.factorId });
      if (challenge.error) {
        toast.error(challenge.error.message);
        setLoading(false);
        return;
      }
      
      const verify = await supabase.auth.mfa.verify({
        factorId: mfaChallenge.factorId,
        challengeId: challenge.data.id,
        code: mfaCode
      });
      
      if (verify.error) {
        toast.error("Incorrect 2FA code.");
        setLoading(false);
        return;
      }
      
      toast.success("Signed in.");
      navigate("/dashboard");
      return;
    }

    // Normal Password Sign In
    const { error } = await signIn(email, password);
    if (error) { 
      toast.error(error.message); 
      setLoading(false);
      return; 
    }
    
    // Check if MFA is required
    const { data: mfaData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (mfaData && mfaData.nextLevel === "aal2" && mfaData.currentLevel === "aal1") {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totpFactor = factors?.totp?.[0];
      if (totpFactor) {
        setMfaChallenge({ factorId: totpFactor.id });
        setLoading(false);
        return; // Don't navigate yet
      }
    }

    setLoading(false);
    toast.success("Signed in.");
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-heading text-[26px] text-foreground">
            After<span className="text-accent-green">Me</span>
          </h1>
          <p className="text-[14px] text-muted-foreground mt-1">Sign in to your estate</p>
        </div>
        <div className="afterme-card">
          {!mfaChallenge ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-[13px]">Email</Label>
                <Input className="mt-1" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div>
                <Label className="text-[13px]">Password</Label>
                <Input className="mt-1" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="text-center mb-4">
                <p className="text-[14px] font-medium text-foreground">Two-Factor Authentication</p>
                <p className="text-[12px] text-muted-foreground mt-1">Enter the 6-digit code from your authenticator app.</p>
              </div>
              <div>
                <Input 
                  className="mt-1 font-mono text-center tracking-widest text-lg" 
                  type="text" 
                  maxLength={6}
                  value={mfaCode} 
                  onChange={e => setMfaCode(e.target.value)} 
                  required 
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading || mfaCode.length < 6}>
                {loading ? "Verifying..." : "Verify Code"}
              </Button>
            </form>
          )}
        </div>
        <p className="text-center text-[13px] text-muted-foreground mt-4">
          Don't have an account?{" "}
          <Link to="/sign-up" className="text-foreground underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default SignIn;
