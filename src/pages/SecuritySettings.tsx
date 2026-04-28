import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { peopleService, type TrustedPerson } from "@/services";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AlertTriangle, Download, KeyRound, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import PasswordStrengthMeter, { meetsAllPasswordRequirements } from "@/components/PasswordStrengthMeter";

const SecuritySettings = () => {
  const { signOut, user } = useAuth();
  const [pwModal, setPwModal] = useState(false);
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [people, setPeople] = useState<TrustedPerson[]>([]);
  const [deleting, setDeleting] = useState(false);
  
  // 2FA State
  const [mfaStatus, setMfaStatus] = useState<"unverified" | "verified" | null>(null);
  const [mfaSecret, setMfaSecret] = useState<string | null>(null);
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaLoading, setMfaLoading] = useState(false);

  const checkMfaStatus = async () => {
    const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error) return;
    
    // Check if any factors are enrolled
    const { data: factorsData } = await supabase.auth.mfa.listFactors();
    const totpFactors = factorsData?.totp || [];
    const isEnrolled = totpFactors.length > 0 && totpFactors[0].status === "verified";
    
    setMfaStatus(isEnrolled ? "verified" : "unverified");
  };

  useEffect(() => { 
    loadPeople(); 
    checkMfaStatus();
  }, []);

  const handleEnrollMfa = async () => {
    setMfaLoading(true);
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp" });
    if (error) {
      toast.error(error.message);
    } else {
      setMfaFactorId(data.id);
      setMfaSecret(data.totp.secret); // The text secret to enter manually
    }
    setMfaLoading(false);
  };

  const handleVerifyMfa = async () => {
    if (!mfaFactorId) return;
    setMfaLoading(true);
    const challenge = await supabase.auth.mfa.challenge({ factorId: mfaFactorId });
    if (challenge.error) {
      toast.error(challenge.error.message);
      setMfaLoading(false);
      return;
    }
    const verify = await supabase.auth.mfa.verify({ factorId: mfaFactorId, challengeId: challenge.data.id, code: mfaCode });
    if (verify.error) {
      toast.error("Incorrect code. Try again.");
    } else {
      toast.success("2FA successfully enabled!");
      setMfaStatus("verified");
      setMfaSecret(null);
    }
    setMfaLoading(false);
  };

  const loadPeople = async () => {
    const data = await peopleService.getAll();
    setPeople(data);
  };

  useEffect(() => { loadPeople(); }, []);

  const newPwValid = meetsAllPasswordRequirements(newPw);
  const confirmMatches = newPw.length > 0 && newPw === confirmPw;
  const canSubmitPw = newPwValid && confirmMatches;

  const handleChangePw = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPwValid) { toast.error("New password must meet all requirements."); return; }
    if (!confirmMatches) { toast.error("Passwords don't match."); return; }
    toast.success("Saved.");
    setPwModal(false);
    setNewPw("");
    setConfirmPw("");
  };

  const handleToggleSuspend = async (id: string) => {
    await peopleService.toggleSuspend(id);
    loadPeople();
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-heading text-[28px] font-normal text-foreground mb-2">Security</h1>
      <p className="text-[14px] text-muted-foreground mb-8">Manage your encryption and account settings.</p>

      <section className="afterme-card mb-6">
        <div className="flex items-start gap-3">
          <KeyRound className="w-5 h-5 text-muted-foreground mt-0.5" />
          <div className="flex-1">
            <p className="text-[14px] font-medium text-foreground mb-1">Master password</p>
            <p className="text-[13px] text-muted-foreground mb-3">Your master password is never stored. It encrypts and decrypts your vault locally.</p>
            <Button size="sm" variant="outline" disabled>Change master password (Coming Soon)</Button>
          </div>
        </div>
      </section>

      <section className="afterme-card mb-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-muted-foreground mt-0.5" />
          <div className="flex-1">
            <p className="text-[14px] font-medium text-foreground mb-1">Two-Factor Authentication (2FA)</p>
            <p className="text-[13px] text-muted-foreground mb-3">Protect your vault from unauthorized access by requiring an authenticator app code on login.</p>
            
            {mfaStatus === "verified" && (
              <div className="bg-accent-green-light text-accent-green text-[13px] px-3 py-2 rounded font-medium inline-block">
                2FA is enabled and active
              </div>
            )}

            {mfaStatus === "unverified" && !mfaSecret && (
              <Button size="sm" onClick={handleEnrollMfa} disabled={mfaLoading}>
                {mfaLoading ? "Loading..." : "Enable 2FA"}
              </Button>
            )}

            {mfaSecret && (
              <div className="bg-secondary p-4 rounded mt-4 space-y-4 border border-border">
                <div>
                  <p className="text-[13px] font-medium text-foreground mb-1">Step 1: Open your Authenticator App</p>
                  <p className="text-[12px] text-muted-foreground">Since we cannot display a QR code securely right now, enter this setup key manually into Google Authenticator, Authy, or 1Password.</p>
                  <code className="block bg-background text-foreground border border-border p-2 rounded mt-2 text-[14px] font-mono break-all text-center selection:bg-accent-blue-light selection:text-accent-blue">
                    {mfaSecret}
                  </code>
                </div>
                <div>
                  <p className="text-[13px] font-medium text-foreground mb-1">Step 2: Enter the 6-digit code</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Input 
                      type="text" 
                      placeholder="123456" 
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      className="max-w-[120px] font-mono text-center tracking-widest"
                      maxLength={6}
                    />
                    <Button size="sm" onClick={handleVerifyMfa} disabled={mfaCode.length < 6 || mfaLoading}>
                      {mfaLoading ? "Verifying..." : "Verify"}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="afterme-card mb-6">
        <div className="flex items-start gap-3">
          <Download className="w-5 h-5 text-muted-foreground mt-0.5" />
          <div className="flex-1">
            <p className="text-[14px] font-medium text-foreground mb-1">Emergency kit</p>
            <p className="text-[13px] text-muted-foreground mb-3">Download a PDF instructions sheet for your executor. This does NOT contain your passwords — it explains how to access AfterMe and what they'll need.</p>
            <Button size="sm" variant="outline" onClick={() => window.open('/recovery-kit', '_blank')}>Print emergency kit</Button>
          </div>
        </div>
      </section>

      <section className="afterme-card mb-6">
        <p className="text-[14px] font-medium text-foreground mb-3">Connected trusted people</p>
        <p className="text-[13px] text-muted-foreground mb-4">People who can trigger verification of your passing.</p>
        {people.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">No trusted people added yet.</p>
        ) : (
          <div className="space-y-3">
            {people.map(person => (
              <div key={person.id} className="flex items-center justify-between">
                <div>
                  <p className="text-[13px] text-foreground">{person.name}</p>
                  <p className="text-[12px] text-muted-foreground">{person.relationship} · {person.accessLevel}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-muted-foreground">{person.suspended ? "Suspended" : "Active"}</span>
                  <Switch checked={!person.suspended} onCheckedChange={() => handleToggleSuspend(person.id)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="afterme-card border-destructive/30 !border-[1px]">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
          <div className="flex-1">
            <p className="text-[14px] font-medium text-foreground mb-1">Delete my account</p>
            <p className="text-[13px] text-muted-foreground mb-3">Permanently wipes all vault data. This cannot be undone.</p>
            <div className="flex items-center gap-3">
              <Input placeholder='Type "DELETE" to confirm' value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)} className="max-w-[200px]" />
              <Button variant="destructive" size="sm" disabled={deleteConfirm !== "DELETE" || deleting}
                onClick={async () => {
                  setDeleting(true);
                  try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (user) {
                      const uid = user.id;
                      await Promise.all([
                        supabase.from("VaultItem").delete().eq("userId", uid),
                        supabase.from("TrustedPerson").delete().eq("userId", uid),
                        supabase.from("SealedMessage").delete().eq("userId", uid),
                        supabase.from("Asset").delete().eq("userId", uid),
                      ]);
                      localStorage.removeItem(`afterme_checkin_${uid}`);
                    }
                    await signOut();
                    toast.success("All data wiped. Account signed out.");
                    window.location.href = "/";
                  } catch {
                    toast.error("Failed to delete data. Please try again.");
                    setDeleting(false);
                  }
                }}>
                {deleting ? "Deleting..." : "Delete account"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Dialog open={pwModal} onOpenChange={(o) => { setPwModal(o); if (!o) { setNewPw(""); setConfirmPw(""); } }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-normal">Change master password</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleChangePw} className="space-y-4 mt-2">
            <div><Label className="text-[13px]">Current password</Label><Input className="mt-1" type="password" required /></div>
            <div>
              <Label className="text-[13px]">New password</Label>
              <Input className="mt-1" type="password" required value={newPw} onChange={e => setNewPw(e.target.value)} />
              <PasswordStrengthMeter password={newPw} />
            </div>
            <div>
              <Label className="text-[13px]">Confirm new password</Label>
              <Input className="mt-1" type="password" required value={confirmPw} onChange={e => setConfirmPw(e.target.value)} />
              {confirmPw.length > 0 && !confirmMatches && (
                <p className="text-[11px] text-destructive mt-1">Passwords don't match.</p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={!canSubmitPw}>Update password</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SecuritySettings;
