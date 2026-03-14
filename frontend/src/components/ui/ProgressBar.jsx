import { motion } from "framer-motion";

export default function ProgressBar({ value, label }) {
  return (
    <div className="space-y-1">
      {label ? <p className="text-sm text-slate-600">{label}</p> : null}
      <div className="h-3 w-full overflow-hidden rounded-full bg-secondary/20">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="h-full rounded-full bg-primary"
        />
      </div>
      <p className="text-xs font-semibold text-primary">{Math.round(value)}%</p>
    </div>
  );
}
