
"use client";

import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import About from "@/components/landing/About";
import { useTheme } from "@/hooks/useTheme";
import { ExternalLink } from "lucide-react";

export default function AboutPage() {
  const { dark, toggleTheme, mounted } = useTheme();

  if (!mounted) {
    return <div className="min-h-screen bg-[#050B18]" />;
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        dark ? "bg-[#050B18] text-white" : "bg-white text-slate-900"
      }`}
    >
      <Navbar dark={dark} onThemeToggle={toggleTheme} />

      <main className="pt-20">
        {/* ABOUT SECTION */}
        <About dark={dark} />

        {/* ZENORA WEBSITE CREDITS */}
        <section
          className={`relative overflow-hidden px-5 py-24 sm:px-8 lg:px-12 ${
            dark ? "bg-[#050B18]" : "bg-slate-50"
          }`}
        >
          {/* Background Glow */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-[120px]" />

          <div className="relative mx-auto max-w-4xl">
            <div
              className={`group relative overflow-hidden rounded-3xl border p-8 text-center shadow-2xl transition duration-500 hover:-translate-y-1 sm:p-12 ${
                dark
                  ? "border-white/10 bg-gradient-to-br from-[#0B1A30] via-[#081426] to-[#06101F] shadow-blue-950/30 hover:border-blue-500/30"
                  : "border-slate-200 bg-white shadow-blue-100/50 hover:border-blue-200"
              }`}
            >
              {/* Decorative Glow */}
              <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-blue-500/10 blur-[90px]" />

              {/* Heading */}
              <div className="relative">
                <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />

                <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-500 sm:text-sm">
                  Website Designed & Developed By
                </p>
              </div>

              {/* ZENORA DETAILS */}
              <div className="relative mx-auto mt-10 flex max-w-lg flex-col items-center gap-7 sm:flex-row sm:justify-center sm:gap-8 sm:text-left">
                {/* ZENORA LOGO */}
                <a
                  href="https://zenora-website-one.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit ZENORA website"
                  className="group/logo relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-blue-500/30 bg-[#071225] p-2 shadow-xl shadow-blue-500/20 transition duration-300 hover:scale-105 hover:border-cyan-400"
                >
                  <img
                    src="https://brave-heart-youth-club.vercel.app/zenora-logo.png"
                    alt="ZENORA Logo"
                    className="h-full w-full object-contain"
                  />
                </a>

                {/* BRAND INFORMATION */}
                <div className="flex flex-col items-center sm:items-start">
                  <a
                    href="https://zenora-website-one.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 text-3xl font-black tracking-[0.16em] text-blue-500 transition hover:text-cyan-400 sm:text-4xl"
                  >
                    ZENORA

                    <ExternalLink
                      size={17}
                      className="transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </a>

                  <p
                    className={`mt-2 text-[10px] font-semibold tracking-[0.2em] ${
                      dark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    WEB DESIGN & DEVELOPMENT
                  </p>

                  {/* CREATOR */}
                  <div className="mt-7">
                    <p
                      className={`text-sm ${
                        dark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Creator
                    </p>

                    <p
                      className={`mt-1 text-lg font-bold ${
                        dark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      Lashith Heshan
                    </p>
                  </div>
                </div>
              </div>

              {/* DIVIDER */}
              <div className="relative mx-auto mt-10 h-px max-w-xs bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />

              {/* TAGLINE */}
              <p className="relative mt-8 text-[10px] font-bold tracking-[0.3em] text-cyan-500 sm:text-xs">
                YOUR VISION. OUR CREATION.
              </p>

              {/* WEBSITE LINK */}
              <div className="relative mt-6">
                <a
                  href="https://zenora-website-one.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 text-xs font-semibold transition hover:text-blue-500 ${
                    dark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  Visit ZENORA Website
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <Footer dark={dark} />
    </div>
  );
}
