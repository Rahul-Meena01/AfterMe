import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/dashboard/StatusBadge";
import AddPersonModal from "@/components/modals/AddPersonModal";
import { peopleService, type TrustedPerson } from "@/services";
import { Info, Trash2 } from "lucide-react";

const roleColors: Record<string, string> = {
  Executor: "bg-accent-green-light text-accent-green",
  Partner: "bg-accent-blue-light text-accent-blue",
  Sibling: "bg-accent-amber-light text-accent-amber",
  Child: "bg-accent-rose-light text-accent-rose",
  Lawyer: "bg-secondary text-muted-foreground",
  Friend: "bg-secondary text-muted-foreground",
  Other: "bg-secondary text-muted-foreground",
};

const People = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: people = [], isLoading } = useQuery({
    queryKey: ["people"],
    queryFn: peopleService.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: peopleService.removePerson,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["people"] }),
  });

  const handleRemove = (id: string) => {
    deleteMutation.mutate(id);
  };

  const getInitials = (name: string) => name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-heading text-[28px] font-normal text-foreground">Trusted people</h1>
        <Button size="sm" onClick={() => setModalOpen(true)}>Add trusted person</Button>
      </div>
      <p className="text-[14px] text-muted-foreground mb-8">These people will be notified and given access when the time comes.</p>

      {isLoading ? <p className="text-muted-foreground text-[14px]">Loading...</p> : people.length === 0 ? (
        <div className="afterme-card text-center py-12">
          <p className="text-muted-foreground text-[14px]">No one here yet — add your first trusted person when you're ready.</p>
        </div>
      ) : (
        <motion.div className="space-y-3" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
          {people.map(person => (
            <motion.div key={person.id} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] } } }} className="afterme-card flex items-center gap-4 py-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[12px] font-medium ${roleColors[person.relationship] || roleColors.Other}`}>
                {getInitials(person.name)}
              </div>
              <div className="flex-1">
                <p className="text-[14px] font-medium text-foreground">{person.name}</p>
                <p className="text-[12px] text-muted-foreground">{person.email}</p>
              </div>
              <StatusBadge status="info" label={person.relationship} />
              <StatusBadge status={person.accessLevel === "Full access" ? "done" : "partial"} label={person.accessLevel} />
              <button onClick={() => handleRemove(person.id)} className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground">
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </motion.div>
      )}

      <div className="mt-10 afterme-card bg-secondary">
        <div className="flex gap-3">
          <Info className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-[14px] font-medium text-foreground mb-1">How verification works</p>
            <p className="text-[13px] text-muted-foreground leading-relaxed">
              When a trusted person reports your passing, AfterMe requires confirmation from at least 2 trusted people before granting access or delivering messages. This prevents false reports.
            </p>
          </div>
        </div>
      </div>

      <AddPersonModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
};

export default People;
