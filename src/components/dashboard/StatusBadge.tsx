import { cn } from "@/lib/utils";

type BadgeStatus = "done" | "partial" | "empty" | "sealed" | "death" | "date" | "info";

interface StatusBadgeProps {
  status: BadgeStatus;
  label: string;
}

const statusStyles: Record<BadgeStatus, string> = {
  done: "bg-accent-green-light text-accent-green",
  partial: "bg-accent-amber-light text-accent-amber",
  empty: "bg-secondary text-muted-foreground",
  sealed: "bg-secondary text-muted-foreground",
  death: "bg-secondary text-muted-foreground",
  date: "bg-accent-blue-light text-accent-blue",
  info: "bg-accent-blue-light text-accent-blue",
};

const StatusBadge = ({ status, label }: StatusBadgeProps) => {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium",
        statusStyles[status]
      )}
    >
      {label}
    </span>
  );
};

export default StatusBadge;
