import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

export default function Landing() {
  return (
    <div className="min-h-screen">
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-20 md:pt-24">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl text-4xl font-bold leading-tight text-slate-100 md:text-6xl"
        >
          ScholarNox turns classes into an always-on study cockpit.
        </motion.h1>
        <p className="mt-5 max-w-2xl text-slate-300">
          Upload PDFs, TXT, PPTX, or paste notes. Generate structured notes, flashcards, quiz mode, and ATS resume coaching in one clean student workspace.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/register">
            <Button>Start Studying</Button>
          </Link>
          <Link to="/login">
            <Button className="bg-secondary">Login</Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-16 md:grid-cols-3">
        {[
          { title: "AI Summarizer", text: "Structured summaries, keywords, and simplified explanations." },
          { title: "Flashcard Lab", text: "Flip-card study mode with progress tracking and mastery stats." },
          { title: "Quiz Engine", text: "MCQ, short answer, and true/false with instant feedback analytics." }
        ].map((item) => (
          <Card key={item.title} className="h-full">
            <h3 className="text-lg font-semibold text-primary">{item.title}</h3>
            <p className="mt-2 text-sm text-slate-300">{item.text}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
