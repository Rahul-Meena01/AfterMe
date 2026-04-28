import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { messageService } from "@/services";
import { useEncryptionKey } from "@/contexts/CryptoContext";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "That didn't work. Please try again.";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

const ComposeMessageModal = ({ open, onOpenChange, onSaved }: Props) => {
  const [toName, setToName] = useState("");
  const [toEmail, setToEmail] = useState("");
  const [trigger, setTrigger] = useState<"death" | "date">("death");
  const [triggerDate, setTriggerDate] = useState<Date>();
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const encryptionKey = useEncryptionKey();
  const queryClient = useQueryClient();

  const wordCount = body.trim().split(/\s+/).filter(Boolean).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toName.trim() || !body.trim()) return;
    setSaving(true);
    try {
      await messageService.compose(encryptionKey, {
        toName,
        toEmail,
        body,
        trigger,
        triggerDate: triggerDate?.toISOString(),
      });
      setToName("");
      setToEmail("");
      setBody("");
      setTrigger("death");
      setTriggerDate(undefined);
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      onSaved?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-normal">Write a sealed message</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-[13px]">To name</Label>
              <Input className="mt-1" value={toName} onChange={e => setToName(e.target.value)} required />
            </div>
            <div>
              <Label className="text-[13px]">To email</Label>
              <Input className="mt-1" type="email" value={toEmail} onChange={e => setToEmail(e.target.value)} />
            </div>
          </div>
          <div>
            <Label className="text-[13px] mb-2 block">When to deliver</Label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setTrigger("death")}
                className={cn("px-3 py-1.5 rounded-full text-[13px] border transition-colors",
                  trigger === "death" ? "bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                )}>On my passing</button>
              <button type="button" onClick={() => setTrigger("date")}
                className={cn("px-3 py-1.5 rounded-full text-[13px] border transition-colors",
                  trigger === "date" ? "bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                )}>On a specific date</button>
            </div>
          </div>
          {trigger === "date" && (
            <div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !triggerDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {triggerDate ? format(triggerDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={triggerDate} onSelect={setTriggerDate} disabled={{ before: new Date() }} initialFocus className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
          )}
          <div>
            <Label className="text-[13px]">Message</Label>
            <Textarea className="mt-1 min-h-[200px]" placeholder="Dear [Name], there's something I've always wanted you to know..." value={body} onChange={e => setBody(e.target.value)} />
            <p className="text-[11px] text-muted-foreground mt-1">{wordCount} words</p>
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Sealing..." : "Seal this message"}
          </Button>
          <p className="text-[12px] text-muted-foreground text-center">This message will be encrypted. Not even AfterMe can read it.</p>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ComposeMessageModal;
