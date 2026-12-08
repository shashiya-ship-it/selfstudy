
"use client";

import { Moon, Sun } from "lucide-react";

type ThemeToggleProps = {
  dark: boolean;
  onToggle: () => void;
  compact?: boolean;
};

export default function ThemeToggle({
  dark,
  onToggle,
  compact = false,
}: ThemeToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={`group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border transition-all duration-300 hover:-translate-y-0.5 ${
        compact ? "h-10 w-10" : "h-11 w-11"
      } ${
        dark
          ? "border-white/10 bg-white/5 text-yellow-300 hover:border-yellow-400/30 hover:bg-yellow-400/10"
          : "border-slate-200 bg-white text-blue-600 shadow-sm hover:border-blue-300 hover:bg-blue-50"
      }`}
    >
      {dark ? (
        <Sun
          size={compact ? 18 : 20}
          className="transition-transform duration-500 group-hover:rotate-45"
        />
      ) : (
        <Moon
          size={compact ? 18 : 20}
          className="transition-transform duration-500 group-hover:-rotate-12"
        />
      )}
    </button>
  );
}
