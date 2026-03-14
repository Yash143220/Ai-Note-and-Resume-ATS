import { motion } from "framer-motion";

export default function Card({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border border-primary/20 bg-slate-900/80 p-5 shadow-panel backdrop-blur ${className}`}
    >
      {children}
    </motion.div>
  );
}
