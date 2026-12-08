
"use client";

import Link from "next/link";
import { BookOpenCheck } from "lucide-react";

type LogoProps = {
  dark?: boolean;
  size?: "sm" | "md" | "lg";
};

export default function Logo({ dark = true, size = "md" }: LogoProps) {
  const sizes = {
    sm: {
      icon: 32,
      title: "text-lg",
      subtitle: "text-[8px]",
    },
    md: {
      icon: 40,
      title: "text-xl",
      subtitle: "text-[9px]",
    },
    lg: {
      icon: 48,
      title: "text-2xl",
      subtitle: "text-[10px]",
    },
  };

  const current = sizes[size];

  return (
    <Link
      href="/"
      aria-label="SELFSTUDY Home"
      className="group inline-flex w-fit items-center gap-3"
    >
      <div
        style={{
          width: current.icon,
          height: current.icon,
        }}
        className="flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white shadow-lg shadow-blue-500/20 transition duration-300 group-hover:rotate-6 group-hover:scale-110"
      >
        <BookOpenCheck
          size={current.icon * 0.55}
          strokeWidth={2.3}
        />
      </div>

      <div className="flex flex-col">
        <span
          className={`${current.title} font-black leading-none tracking-[0.08em] ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          SELFSTUDY
        </span>

        <span
          className={`mt-1 ${current.subtitle} font-bold tracking-[0.2em] ${
            dark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          YOUR LEARNING SPACE
        </span>
      </div>
    </Link>
  );
}
