import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Key, Shield, FileText, Heart } from "lucide-react";
import { motion } from "framer-motion";
import CompletenessRing from "@/components/dashboard/CompletenessRing";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  calculateCompleteness,
  vaultService,
  peopleService,
  messageService,
  type SealedMessage,
  type TrustedPerson,
} from "@/services";
import { useEncryptionKey } from "@/contexts/CryptoContext";

const stagger = {
  animate: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const } },
};

const Dashboard = () => {
  const encryptionKey = useEncryptionKey();

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", encryptionKey],
    queryFn: async () => {
      const [comp, vault, ppl, msgs, cts] = await Promise.all([
        calculateCompleteness(encryptionKey),
        vaultService.getItems(encryptionKey),
        peopleService.getAll(),
        messageService.getAll(encryptionKey),
        vaultService.getCategoryCounts(),
      ]);
      return {
        completeness: comp.score,
        missing: comp.missing,
        vaultCount: vault.length,
        people: ppl,
        messages: msgs,
        counts: cts,
      };
    },
  });

  if (isLoading || !data) return <p className="text-muted-foreground text-[14px]">Loading...</p>;

  const { completeness, missing, vaultCount, people, messages, counts } = data;

  const metricCards = [
    { label: "Vault items", count: vaultCount, sub: "accounts, docs, credentials" },
    { label: "Trusted people", count: people.length, sub: people.map(p => p.relationship.toLowerCase()).join(", ") || "none yet" },
    { label: "Messages ready", count: messages.length, sub: "sealed · unlocks on passing" },
  ];

  const vaultSections = [
    { name: "Accounts & Passwords", icon: Key, count: counts.accounts || 0, status: (counts.accounts || 0) >= 2 ? "done" as const : (counts.accounts || 0) > 0 ? "partial" as const : "empty" as const },
    { name: "Insurance Policies", icon: Shield, count: counts.insurance || 0, status: (counts.insurance || 0) >= 2 ? "done" as const : (counts.insurance || 0) > 0 ? "partial" as const : "empty" as const },
    { name: "Legal Documents", icon: FileText, count: counts.legal || 0, status: (counts.legal || 0) >= 1 ? "done" as const : "empty" as const },
    { name: "Final Wishes", icon: Heart, count: counts.wishes || 0, status: (counts.wishes || 0) >= 1 ? "partial" as const : "empty" as const },
  ];

  const roleColors: Record<string, string> = {
    Executor: "bg-accent-green-light text-accent-green",
    Partner: "bg-accent-blue-light text-accent-blue",
    Sibling: "bg-accent-amber-light text-accent-amber",
    Child: "bg-accent-rose-light text-accent-rose",
  };

  const getInitials = (name: string) => name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <motion.div className="max-w-5xl" variants={stagger} initial="initial" animate="animate">
      <motion.div variants={fadeUp} className="flex items-center justify-between mb-8">
        <h1 className="font-heading text-[20px] italic text-foreground font-normal">Your estate, organised.</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <CompletenessRing percentage={completeness} />
            <span className="text-[13px] text-muted-foreground">{completeness}% complete</span>
          </div>
          <Link to="/vault"><Button size="sm">Add item</Button></Link>
        </div>
      </motion.div>

      {completeness < 100 && (
        <motion.div variants={fadeUp} className="mb-6 px-4 py-3 rounded-lg bg-accent-amber-light border-l-2 border-accent-amber">
          <p className="text-[13px] text-foreground">
            <span className="font-medium">Action needed:</span> You have incomplete sections.{" "}
            {missing.length > 0 && <span className="text-muted-foreground">{missing[0]}</span>}
          </p>
        </motion.div>
      )}

      <motion.div variants={fadeUp} className="grid grid-cols-3 gap-4 mb-8">
        {metricCards.map((card) => (
          <motion.div
            key={card.label}
            className="bg-secondary rounded-lg p-5"
            whileHover={{ y: -2, transition: { duration: 0.2 } }}
          >
            <p className="text-[12px] text-muted-foreground mb-1">{card.label}</p>
            <p className="text-[28px] font-heading font-light text-foreground leading-none mb-1">{card.count}</p>
            <p className="text-[12px] text-muted-foreground">{card.sub}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={fadeUp} className="mb-8">
        <h2 className="font-heading text-[18px] font-normal text-foreground mb-4">Vault overview</h2>
        <div className="grid grid-cols-2 gap-4">
          {vaultSections.map(section => (
            <Link key={section.name} to="/vault" className="afterme-card flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <section.icon className="w-[18px] h-[18px] text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-[14px] font-medium text-foreground">{section.name}</p>
                <p className="text-[12px] text-muted-foreground">{section.count} items</p>
              </div>
              <StatusBadge status={section.status} label={section.status === "done" ? "Done" : section.status === "partial" ? "Partial" : "Empty"} />
            </Link>
          ))}
        </div>
      </motion.div>

      <motion.div variants={fadeUp} className="mb-8">
        <h2 className="font-heading text-[18px] font-normal text-foreground mb-4">Trusted people</h2>
        <div className="flex gap-4">
          {people.map(person => (
            <Link key={person.id} to="/people" className="afterme-card flex items-center gap-3 min-w-[220px]">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-medium ${roleColors[person.relationship] || "bg-secondary text-muted-foreground"}`}>
                {getInitials(person.name)}
              </div>
              <div>
                <p className="text-[13px] font-medium text-foreground">{person.name}</p>
                <p className="text-[11px] text-muted-foreground">{person.relationship} · {person.accessLevel}</p>
              </div>
            </Link>
          ))}
          {people.length === 0 && <p className="text-[13px] text-muted-foreground">No trusted people yet.</p>}
        </div>
      </motion.div>

      <motion.div variants={fadeUp}>
        <h2 className="font-heading text-[18px] font-normal text-foreground mb-4">Sealed messages</h2>
        <div className="space-y-3">
          {messages.slice(0, 2).map(msg => (
            <Link key={msg.id} to="/messages" className="afterme-card flex items-center justify-between py-4">
              <div>
                <p className="text-[13px] font-medium text-foreground">To {msg.toName}</p>
                <p className="text-[12px] text-muted-foreground italic">
                  {msg.body.split(" ").slice(0, 6).join(" ")}...
                </p>
              </div>
              <StatusBadge
                status={msg.triggerType === "death" ? "death" : "date"}
                label={msg.triggerType === "death" ? "On passing" : `Date: ${msg.triggerDate ? new Date(msg.triggerDate).toLocaleDateString() : ""}`}
              />
            </Link>
          ))}
          {messages.length === 0 && <p className="text-[13px] text-muted-foreground">No sealed messages yet.</p>}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
