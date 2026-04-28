import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import PasswordStrengthMeter, { meetsAllPasswordRequirements } from "@/components/PasswordStrengthMeter";

const SignUp = () => {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [step, setStep] = useState<"account" | "master">("account");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [masterPw, setMasterPw] = useState("");
  const [masterPwConfirm, setMasterPwConfirm] = useState("");
  const [understood, setUnderstood] = useState(false);
  const [loading, setLoading] = useState(false);

  const accountPwValid = meetsAllPasswordRequirements(password);
  const masterPwValid = meetsAllPasswordRequirements(masterPw);
  const masterPwMatch = masterPw.length > 0 && masterPw === masterPwConfirm;

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountPwValid) {
      toast.error("Account password must meet all requirements.");
      return;
    }
    setStep("master");
  };

  const handleMasterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!masterPwValid) { toast.error("Master password must meet all requirements."); return; }
    if (!masterPwMatch) { toast.error("Master passwords don't match."); return; }
    if (!understood) { toast.error("Please confirm you understand."); return; }
    setLoading(true);
    const { error } = await signUp(email, password);
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Account created! Check your email to confirm, then sign in.");
    navigate("/sign-in");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-heading text-[26px] text-foreground">
            After<span className="text-accent-green">Me</span>
          </h1>
          <p className="text-[14px] text-muted-foreground mt-1">
            {step === "account" ? "Create your account" : "Set your master password"}
          </p>
        </div>

        {step === "account" ? (
          <div className="afterme-card">
            <form onSubmit={handleAccountSubmit} className="space-y-4">
              <div>
                <Label className="text-[13px]">Email</Label>
                <Input className="mt-1" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div>
                <Label className="text-[13px]">Password</Label>
                <Input className="mt-1" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
                <PasswordStrengthMeter password={password} />
              </div>
              <Button type="submit" className="w-full" disabled={!accountPwValid}>Continue</Button>
            </form>
          </div>
        ) : (
          <div className="afterme-card">
            <form onSubmit={handleMasterSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => setStep("account")}
                className="flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors mb-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <div className="bg-accent-amber-light rounded-lg p-3 flex gap-2">
                <AlertTriangle className="w-4 h-4 text-accent-amber flex-shrink-0 mt-0.5" />
                <p className="text-[12px] text-foreground leading-relaxed">
                  This password encrypts your vault. We cannot recover it. Write it down and keep it safe.
                </p>
              </div>
              <div>
                <Label className="text-[13px]">Master password</Label>
                <Input className="mt-1" type="password" value={masterPw} onChange={e => setMasterPw(e.target.value)} required minLength={8} />
                <PasswordStrengthMeter password={masterPw} />
              </div>
              <div>
                <Label className="text-[13px]">Confirm master password</Label>
                <Input className="mt-1" type="password" value={masterPwConfirm} onChange={e => setMasterPwConfirm(e.target.value)} required />
                {masterPwConfirm.length > 0 && !masterPwMatch && (
                  <p className="text-[11px] text-destructive mt-1">Passwords don't match.</p>
                )}
              </div>
              <div className="flex items-start gap-2">
                <Checkbox id="understand" checked={understood} onCheckedChange={(v) => setUnderstood(v === true)} className="mt-0.5" />
                <label htmlFor="understand" className="text-[12px] text-muted-foreground leading-relaxed cursor-pointer">
                  I understand I cannot recover this password
                </label>
              </div>
              <Button type="submit" className="w-full" disabled={!understood || !masterPwValid || !masterPwMatch || loading}>
                {loading ? "Creating..." : "Create account"}
              </Button>
            </form>
          </div>
        )}

        <p className="text-center text-[13px] text-muted-foreground mt-4">
          Already have an account?{" "}
          <Link to="/sign-in" className="text-foreground underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default SignUp;

