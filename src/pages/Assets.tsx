import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/dashboard/StatusBadge";
import AddAssetModal from "@/components/modals/AddAssetModal";
import { assetService, type Asset } from "@/services";
import { useEncryptionKey } from "@/contexts/CryptoContext";
import { Trash2 } from "lucide-react";

const assetTabs = ["All", "Property", "Bank", "Insurance", "Investments", "Vehicles", "Crypto"];

const Assets = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("All");
  const encryptionKey = useEncryptionKey();
  const queryClient = useQueryClient();

  const { data: allAssets = [], isLoading } = useQuery({
    queryKey: ["assets", encryptionKey],
    queryFn: () => assetService.getAll(encryptionKey),
  });

  const assets = activeTab === "All" ? allAssets : allAssets.filter(a => a.type === activeTab);

  const totalValue = allAssets.reduce((sum, a) => {
    const num = parseFloat((a.estimatedValue || "0").replace(/[^0-9.]/g, ""));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  const deleteMutation = useMutation({
    mutationFn: assetService.deleteAsset,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["assets"] }),
  });

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-heading text-[28px] font-normal text-foreground">Assets & policies</h1>
        <Button size="sm" onClick={() => setModalOpen(true)}>Add asset</Button>
      </div>
      <p className="text-[14px] text-muted-foreground mb-6">Document what you own so your family can find it.</p>

      <div className="bg-secondary rounded-lg p-4 mb-6 flex gap-8">
        <div>
          <p className="text-[12px] text-muted-foreground">Total assets</p>
          <p className="text-[22px] font-heading font-light text-foreground">{allAssets.length}</p>
        </div>
        <div>
          <p className="text-[12px] text-muted-foreground">Estimated total value</p>
          <p className="text-[22px] font-heading font-light text-foreground">£{totalValue.toLocaleString()}</p>
        </div>
      </div>

      <div className="flex gap-1 mb-6 flex-wrap">
        {assetTabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-full text-[12px] transition-colors ${
              activeTab === tab ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-border"
            }`}>
            {tab}
          </button>
        ))}
      </div>

      {isLoading ? <p className="text-muted-foreground text-[14px]">Loading...</p> : assets.length === 0 ? (
        <div className="afterme-card text-center py-12">
          <p className="text-muted-foreground text-[14px]">No assets in this category yet.</p>
        </div>
      ) : (
        <motion.div className="space-y-2" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
          {assets.map(asset => (
            <motion.div key={asset.id} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] } } }} className="afterme-card flex items-center justify-between py-4">
              <div className="flex-1">
                <p className="text-[14px] font-medium text-foreground">{asset.label}</p>
                <p className="text-[12px] text-muted-foreground">
                  Updated {new Date(asset.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status="info" label={asset.type} />
                {asset.estimatedValue && (
                  <span className="text-[13px] text-foreground font-medium">{asset.estimatedValue}</span>
                )}
                <button onClick={() => handleDelete(asset.id)} className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      <AddAssetModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
};

export default Assets;
