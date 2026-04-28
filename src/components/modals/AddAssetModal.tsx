import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { assetService } from "@/services";
import { useEncryptionKey } from "@/contexts/CryptoContext";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const assetTypes = ["Property", "Bank", "Insurance", "Investments", "Vehicles", "Crypto", "Other"];

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "That didn't work. Please try again.";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

const AddAssetModal = ({ open, onOpenChange, onSaved }: Props) => {
  const [type, setType] = useState("Property");
  const encryptionKey = useEncryptionKey();
  const [label, setLabel] = useState("");
  const [estimatedValue, setEstimatedValue] = useState("");
  const [details, setDetails] = useState("");
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    setSaving(true);
    try {
      await assetService.addAsset(encryptionKey, { type, label, estimatedValue, details });
      setLabel("");
      setEstimatedValue("");
      setDetails("");
      setType("Property");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["assets"] });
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
          <DialogTitle className="font-heading text-xl font-normal">Add asset</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label className="text-[13px]">Asset type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {assetTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-[13px]">Label</Label>
            <Input className="mt-1" placeholder="e.g. Family Home" value={label} onChange={e => setLabel(e.target.value)} required />
          </div>
          <div>
            <Label className="text-[13px]">Estimated value (optional)</Label>
            <Input className="mt-1" placeholder="£0" value={estimatedValue} onChange={e => setEstimatedValue(e.target.value)} />
          </div>
          <div>
            <Label className="text-[13px]">Details / notes (encrypted)</Label>
            <Textarea className="mt-1" rows={3} value={details} onChange={e => setDetails(e.target.value)} />
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddAssetModal;
