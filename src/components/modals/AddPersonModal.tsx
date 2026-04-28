import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { peopleService } from "@/services";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const relationships = ["Executor", "Partner", "Sibling", "Child", "Lawyer", "Friend", "Other"];
const accessLevels = ["Full access", "Partial", "Messages only"];

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "That didn't work. Please try again.";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

const AddPersonModal = ({ open, onOpenChange, onSaved }: Props) => {
  const [name, setName] = useState("");
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [relationship, setRelationship] = useState("Executor");
  const [accessLevel, setAccessLevel] = useState("Full access");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSaving(true);
    try {
      await peopleService.addPerson({ name, email, relationship, accessLevel });
      setName("");
      setEmail("");
      setRelationship("Executor");
      setAccessLevel("Full access");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["people"] });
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
          <DialogTitle className="font-heading text-xl font-normal">Add trusted person</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label className="text-[13px]">Full name</Label>
            <Input className="mt-1" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div>
            <Label className="text-[13px]">Email address</Label>
            <Input className="mt-1" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <Label className="text-[13px]">Relationship</Label>
            <Select value={relationship} onValueChange={setRelationship}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {relationships.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-[13px]">Access level</Label>
            <Select value={accessLevel} onValueChange={setAccessLevel}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {accessLevels.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddPersonModal;
