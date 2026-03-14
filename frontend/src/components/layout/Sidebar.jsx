import { NavLink } from "react-router-dom";

const links = [
  { label: "Dashboard", to: "/app/dashboard" },
  { label: "Upload Material", to: "/app/upload" },
  { label: "AI Notes", to: "/app/notes" },
  { label: "Flashcards", to: "/app/flashcards" },
  { label: "Quiz Mode", to: "/app/quiz" },
  { label: "ATS Resume Lab", to: "/app/ats" },
  { label: "Progress Analytics", to: "/app/analytics" }
];

export default function Sidebar() {
  return (
    <aside className="module-grid w-full border-b border-primary/20 bg-slate-950/85 md:w-72 md:border-b-0 md:border-r">
      <div className="px-5 py-6">
        <h1 className="text-2xl font-bold text-primary">ScholarNox</h1>
        <p className="mt-1 text-xs text-slate-300">Study OS for notes, quizzes, and career prep</p>
      </div>
      <nav className="space-y-1 px-3 pb-4">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `block rounded-xl px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-primary text-slate-950"
                  : "text-slate-200 hover:bg-secondary/20"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
