import { motion } from "framer-motion";

export default function Flashcard({ card, flipped, onToggle }) {
  return (
    <div className="perspective-[1000px] h-64 w-full cursor-pointer" onClick={onToggle}>
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.45 }}
        className="relative h-full w-full rounded-2xl"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center rounded-2xl border border-primary/20 bg-white p-6 text-center shadow-panel"
          style={{ backfaceVisibility: "hidden" }}
        >
          <div>
            <p className="text-xs uppercase tracking-wide text-secondary">Question</p>
            <p className="mt-3 text-lg font-semibold text-slate-800">{card.question}</p>
          </div>
        </div>

        <div
          className="absolute inset-0 flex items-center justify-center rounded-2xl border border-accent/20 bg-accent/10 p-6 text-center"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div>
            <p className="text-xs uppercase tracking-wide text-accent">Answer</p>
            <p className="mt-3 text-base font-medium text-slate-800">{card.answer}</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
