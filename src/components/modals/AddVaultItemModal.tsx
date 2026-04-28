import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { vaultService } from "@/services";
import { useEncryptionKey } from "@/contexts/CryptoContext";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const categoryOptions = [
  { value: "accounts", label: "Accounts & Passwords" },
  { value: "insurance", label: "Insurance Policies" },
  { value: "legal", label: "Legal Documents" },
  { value: "finance", label: "Bank & Finance" },
  { value: "wishes", label: "Final Wishes" },
  { value: "other", label: "Other" },
];

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "That didn't work. Please try again.";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultCategory?: string;
  onSaved?: () => void;
}

const AddVaultItemModal = ({ open, onOpenChange, defaultCategory, onSaved }: Props) => {
  const [category, setCategory] = useState(defaultCategory || "accounts");
  const [label, setLabel] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const encryptionKey = useEncryptionKey();
  const queryClient = useQueryClient();

  // Reset form when modal opens, syncing with current defaultCategory
  useEffect(() => {
    if (open) {
      setCategory(defaultCategory || "accounts");
      setLabel("");
      setUsername("");
      setPassword("");
      setNotes("");
    }
  }, [open, defaultCategory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    setSaving(true);
    try {
      await vaultService.createItem(encryptionKey, { category, label, username, password, notes, value: "" });
      setLabel("");
      setUsername("");
      setPassword("");
      setNotes("");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["vault"] });
      onSaved?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-normal">Add vault item</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label className="text-[13px]">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {categoryOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-[13px]">Label</Label>
            <Input className="mt-1" placeholder="e.g. Gmail" value={label} onChange={e => setLabel(e.target.value)} required />
          </div>
          {(category === "accounts" || category === "finance") && (
            <>
              <div>
                <Label className="text-[13px]">Username / Email</Label>
                <Input className="mt-1" value={username} onChange={e => setUsername(e.target.value)} />
              </div>
              <div>
                <Label className="text-[13px]">Password</Label>
                <Input className="mt-1" type="password" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
            </>
          )}
          <div>
            <Label className="text-[13px]">Notes</Label>
            <Textarea className="mt-1" rows={3} value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Saving..." : "Save encrypted"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddVaultItemModal;
