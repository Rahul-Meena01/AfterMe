import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Key, Shield, FileText, Landmark, Heart, Folder } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/dashboard/StatusBadge";
import AddVaultItemModal from "@/components/modals/AddVaultItemModal";
import { vaultService } from "@/services";

const categories = [
  { key: "accounts", name: "Accounts & Passwords", icon: Key, color: "bg-accent-blue-light" },
  { key: "insurance", name: "Insurance Policies", icon: Shield, color: "bg-accent-green-light" },
  { key: "legal", name: "Legal Documents", icon: FileText, color: "bg-accent-amber-light" },
  { key: "finance", name: "Bank & Finance", icon: Landmark, color: "bg-accent-blue-light" },
  { key: "wishes", name: "Final Wishes", icon: Heart, color: "bg-accent-rose-light" },
  { key: "other", name: "Other", icon: Folder, color: "bg-secondary" },
];

const Vault = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const loadCounts = async () => {
    try {
      const c = await vaultService.getCategoryCounts();
      setCounts(c);
    } catch (error) {
      console.error("Failed to load vault counts:", error);
    }
    setLoading(false);
  };

  useEffect(() => { loadCounts(); }, []);

  return (
    <div className="max-w-4xl">
      <p className="text-[13px] text-muted-foreground mb-1">My Estate / Vault</p>
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-heading text-[28px] font-normal text-foreground">Your vault</h1>
        <Button size="sm" onClick={() => setModalOpen(true)}>Add item</Button>
      </div>
      <p className="text-[14px] text-muted-foreground mb-8">All sensitive information, encrypted before storage.</p>

      {loading ? <p className="text-muted-foreground text-[14px]">Loading...</p> : (
        <motion.div className="grid grid-cols-2 lg:grid-cols-3 gap-4" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}>
          {categories.map(cat => {
            const count = counts[cat.key] || 0;
            const status = count === 0 ? "empty" : count >= 2 ? "done" : "partial";
            return (
              <motion.div key={cat.key} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] } } }}>
                <Link to={`/vault/${cat.key}`} className="afterme-card hover:border-foreground/20 transition-colors group block">
                  <div className={`w-10 h-10 rounded-lg ${cat.color} flex items-center justify-center mb-3`}>
                    <cat.icon className="w-[18px] h-[18px] text-foreground/60" />
                  </div>
                  <p className="text-[14px] font-medium text-foreground mb-1">{cat.name}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] text-muted-foreground">{count} items stored</p>
                    <StatusBadge status={status} label={status === "done" ? "Done" : status === "partial" ? "Partial" : "Empty"} />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      <AddVaultItemModal open={modalOpen} onOpenChange={setModalOpen} onSaved={loadCounts} />
    </div>
  );
};

export default Vault;
