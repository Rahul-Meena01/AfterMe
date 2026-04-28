import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ComposeMessageModal from "@/components/modals/ComposeMessageModal";
import { messageService, type SealedMessage } from "@/services";
import { useEncryptionKey } from "@/contexts/CryptoContext";
import { Trash2 } from "lucide-react";

const Messages = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const encryptionKey = useEncryptionKey();
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["messages", encryptionKey],
    queryFn: () => messageService.getAll(encryptionKey),
  });

  const deleteMutation = useMutation({
    mutationFn: messageService.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["messages"] }),
  });

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const getPreview = (body: string) => {
    const words = body.split(" ").slice(0, 6).join(" ");
    return words + (body.split(" ").length > 6 ? "..." : "");
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-heading text-[28px] font-normal text-foreground">Sealed messages</h1>
        <Button size="sm" onClick={() => setModalOpen(true)}>Write a message</Button>
      </div>
      <p className="text-[14px] text-muted-foreground mb-8">Written by you. Delivered only when the moment comes.</p>

      {isLoading ? <p className="text-muted-foreground text-[14px]">Loading...</p> : messages.length === 0 ? (
        <div className="afterme-card text-center py-12">
          <p className="text-muted-foreground text-[14px]">No messages yet — write your first when you're ready.</p>
        </div>
      ) : (
        <motion.div className="space-y-3" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
          {messages.map(msg => (
            <motion.div key={msg.id} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] } } }} className="afterme-card flex items-center justify-between py-4">
              <div>
                <p className="text-[14px] font-medium text-foreground">To {msg.toName}</p>
                <p className="text-[12px] text-muted-foreground italic">{getPreview(msg.body)}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge
                  status={msg.triggerType === "death" ? "death" : "date"}
                  label={msg.triggerType === "death" ? "On passing" : `Date: ${msg.triggerDate ? new Date(msg.triggerDate).toLocaleDateString() : ""}`}
                />
                <StatusBadge status="sealed" label={msg.status === "sealed" ? "Sealed" : "Delivered"} />
                <button onClick={() => handleDelete(msg.id)} className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      <ComposeMessageModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
};

export default Messages;
