import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

export const getPasswordStrength = (pw: string): { score: number; label: string; color: string } => {
  if (!pw) return { score: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  if (score <= 1) return { score: 1, label: "Weak", color: "bg-destructive" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-accent-amber" };
  if (score === 3) return { score: 3, label: "Good", color: "bg-accent-amber" };
  if (score === 4) return { score: 4, label: "Strong", color: "bg-accent-green" };
  return { score: 5, label: "Very strong", color: "bg-accent-green" };
};

// eslint-disable-next-line react-refresh/only-export-components
export const meetsAllPasswordRequirements = (pw: string): boolean =>
  pw.length >= 8 && /[A-Z]/.test(pw) && /\d/.test(pw) && /[^a-zA-Z0-9]/.test(pw);

interface PasswordStrengthMeterProps {
  password: string;
}

const PasswordStrengthMeter = ({ password }: PasswordStrengthMeterProps) => {
  if (!password) return null;
  const strength = getPasswordStrength(password);

  const requirements = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "Uppercase letter", met: /[A-Z]/.test(password) },
    { label: "Number", met: /\d/.test(password) },
    { label: "Symbol", met: /[^a-zA-Z0-9]/.test(password) },
  ];

  return (
    <div className="mt-2 space-y-2">
      <div className="space-y-1">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(i => (
            <motion.div
              key={i}
              className={`h-1 flex-1 rounded-full ${i <= strength.score ? strength.color : "bg-muted"}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.2, delay: i * 0.04 }}
            />
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground">{strength.label}</p>
      </div>
      <ul className="space-y-1">
        {requirements.map(req => (
          <li key={req.label} className="flex items-center gap-1.5 text-[11px]">
            {req.met ? (
              <Check className="w-3 h-3 text-accent-green" />
            ) : (
              <X className="w-3 h-3 text-muted-foreground" />
            )}
            <span className={req.met ? "text-foreground" : "text-muted-foreground"}>
              {req.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PasswordStrengthMeter;
