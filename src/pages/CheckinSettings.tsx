import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { checkinService, vaultService, type CheckinData, type VaultItem } from "@/services";
import { useEncryptionKey } from "@/contexts/CryptoContext";
import { CheckCircle } from "lucide-react";
import { toast } from "sonner";

const CheckinSettings = () => {
  const [data, setData] = useState<CheckinData>({ lastCheckin: null, nextCheckin: null });
  const [confirmed, setConfirmed] = useState(false);
  const [reviewItems, setReviewItems] = useState<VaultItem[]>([]);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const encryptionKey = useEncryptionKey();

  useEffect(() => {
    const load = async () => {
      const [checkin, items] = await Promise.all([
        checkinService.get(),
        vaultService.getItems(encryptionKey),
      ]);
      setData(checkin);
      setReviewItems(items.slice(0, 4));
      setLoading(false);
    };
    load();
  }, [encryptionKey]);

  const now = new Date();
  const nextDate = data.nextCheckin ? new Date(data.nextCheckin) : null;
  const daysUntil = nextDate ? Math.max(0, Math.ceil((nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))) : null;
  const progress = daysUntil !== null ? Math.max(0, ((365 - daysUntil) / 365) * 100) : 0;

  const handleConfirm = async () => {
    const updated = await checkinService.confirm();
    setData(updated);
    setConfirmed(true);
    toast.success("Saved.");
  };

  if (loading) return <p className="text-muted-foreground text-[14px]">Loading...</p>;

  return (
    <div className="max-w-2xl">
      <h1 className="font-heading text-[28px] font-normal text-foreground mb-2">Annual check-in</h1>
      <p className="text-[14px] text-muted-foreground mb-8">Review your estate once a year to keep it current.</p>

      <div className="afterme-card mb-8">
        <div className="grid grid-cols-2 gap-6 mb-4">
          <div>
            <p className="text-[12px] text-muted-foreground mb-1">Last check-in</p>
            <p className="text-[14px] text-foreground">{data.lastCheckin ? new Date(data.lastCheckin).toLocaleDateString() : "Never"}</p>
          </div>
          <div>
            <p className="text-[12px] text-muted-foreground mb-1">Next check-in due</p>
            <p className="text-[14px] text-foreground">{nextDate ? nextDate.toLocaleDateString() : "Not set"}</p>
          </div>
        </div>
        {daysUntil !== null && (
          <div>
            <div className="flex justify-between text-[12px] text-muted-foreground mb-1">
              <span>{365 - daysUntil} days elapsed</span>
              <span>{daysUntil} days remaining</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        )}
      </div>

      {confirmed ? (
        <div className="afterme-card text-center py-8">
          <CheckCircle className="w-8 h-8 text-accent-green mx-auto mb-3" />
          <p className="text-[14px] text-foreground font-medium">Check-in confirmed</p>
          <p className="text-[13px] text-muted-foreground mt-1">Your next check-in is in 365 days.</p>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <h2 className="font-heading text-[18px] font-normal text-foreground mb-4">Items needing review</h2>
            {reviewItems.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">All items are up to date.</p>
            ) : (
              <div className="space-y-2">
                {reviewItems.map(item => (
                  <div key={item.id} className="afterme-card flex items-center gap-3 py-3">
                    <Checkbox
                      checked={checkedItems.has(item.id)}
                      onCheckedChange={() => {
                        setCheckedItems(prev => {
                          const next = new Set(prev);
                          if (next.has(item.id)) {
                            next.delete(item.id);
                          } else {
                            next.add(item.id);
                          }
                          return next;
                        });
                      }}
                    />
                    <div>
                      <p className="text-[13px] text-foreground">{item.label}</p>
                      <p className="text-[11px] text-muted-foreground">Last updated: {new Date(item.updatedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button onClick={handleConfirm} disabled={reviewItems.length > 0 && checkedItems.size < reviewItems.length}>
            Everything is current — confirm check-in
          </Button>
        </>
      )}
    </div>
  );
};

export default CheckinSettings;
