import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useParams, Link } from "react-router-dom";
import { Trash2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import AddVaultItemModal from "@/components/modals/AddVaultItemModal";
import { vaultService, type VaultItem } from "@/services";
import { useEncryptionKey } from "@/contexts/CryptoContext";

const categoryNames: Record<string, string> = {
  accounts: "Accounts & Passwords",
  insurance: "Insurance Policies",
  legal: "Legal Documents",
  finance: "Bank & Finance",
  wishes: "Final Wishes",
  other: "Other",
};

const VaultCategory = () => {
  const { category } = useParams<{ category: string }>();
  const [modalOpen, setModalOpen] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const encryptionKey = useEncryptionKey();
  const queryClient = useQueryClient();

  const title = categoryNames[category || ""] || "Vault";

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["vault", category, encryptionKey],
    queryFn: () => vaultService.getItems(encryptionKey, category),
  });

  const toggleReveal = (id: string) => {
    setRevealed(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const deleteMutation = useMutation({
    mutationFn: vaultService.deleteItem,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vault"] }),
  });

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  return (
    <div className="max-w-3xl">
      <p className="text-[13px] text-muted-foreground mb-1">
        <Link to="/vault" className="hover:text-foreground transition-colors">My Estate / Vault</Link> / {title}
      </p>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-[28px] font-normal text-foreground">{title}</h1>
        <Button size="sm" onClick={() => setModalOpen(true)}>Add item</Button>
      </div>

      {isLoading ? <p className="text-muted-foreground text-[14px]">Loading...</p> : items.length === 0 ? (
        <div className="afterme-card text-center py-12">
          <p className="text-muted-foreground text-[14px]">Nothing here yet — add your first item when you're ready.</p>
        </div>
      ) : (
        <motion.div className="space-y-2" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
          {items.map(item => {
            const isRevealed = revealed.has(item.id);
            return (
              <motion.div key={item.id} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] } } }} className="afterme-card flex items-center justify-between py-4">
                <div className="flex-1">
                  <p className="text-[14px] font-medium text-foreground">{item.label}</p>
                  <div className="flex gap-4 mt-1 text-[12px] text-muted-foreground">
                    {item.username && (
                      <span>User: {isRevealed ? item.username : "••••••"}</span>
                    )}
                    {item.password && (
                      <span>Pass: {isRevealed ? item.password : "••••••"}</span>
                    )}
                    {item.notes && !item.username && !item.password && (
                      <span>{isRevealed ? item.notes : "••••••"}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleReveal(item.id)} className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground">
                    {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      <AddVaultItemModal open={modalOpen} onOpenChange={setModalOpen} defaultCategory={category} />
    </div>
  );
};

export default VaultCategory;
