import { useEffect, useState } from "react";
import Button from "../ui/Button";

export default function Topbar({ user, onLogout }) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("scholarnox_theme", next ? "dark" : "light");
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-primary/20 bg-slate-950/80 px-4 backdrop-blur md:px-6">
      <div>
        <p className="text-sm text-slate-300">Welcome back</p>
        <p className="font-semibold text-slate-100">{user?.name || "Student"}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          className="rounded-xl border border-primary/30 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary/10"
          onClick={toggleTheme}
          type="button"
        >
          {isDark ? "Switch to Light" : "Switch to Dark"}
        </button>
        <Button className="bg-accent hover:brightness-105" onClick={onLogout}>
          Logout
        </Button>
      </div>
    </header>
  );
}
