import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface CompletenessRingProps {
  percentage: number;
  size?: number;
}

const CompletenessRing = ({ percentage, size = 32 }: CompletenessRingProps) => {
  const [animatedPercent, setAnimatedPercent] = useState(0);
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPercent / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedPercent(percentage), 200);
    return () => clearTimeout(timer);
  }, [percentage]);

  return (
    <motion.svg
      width={size}
      height={size}
      className="transform -rotate-90"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="hsl(var(--border))"
        strokeWidth={strokeWidth}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="hsl(var(--accent-green))"
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={circumference}
        strokeLinecap="round"
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1], delay: 0.3 }}
      />
    </motion.svg>
  );
};

export default CompletenessRing;
