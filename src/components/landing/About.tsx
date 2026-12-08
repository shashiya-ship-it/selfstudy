
"use client";

import {
  BookOpenCheck,
  Target,
  Lightbulb,
  Rocket,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type AboutProps = {
  dark: boolean;
};

const highlights = [
  {
    icon: Target,
    title: "Your Goals, Your Way",
    description:
      "Set personal learning goals and create a study routine that fits your lifestyle and daily schedule.",
  },
  {
    icon: Lightbulb,
    title: "Learn Smarter",
    description:
      "Use powerful and organized tools to make every study session more focused and productive.",
  },
  {
    icon: ShieldCheck,
    title: "Your Personal Space",
    description:
      "Keep all your learning activities, study materials, and personal information organized in one place.",
  },
];

export default function About({ dark }: AboutProps) {
  return (
    <section
      id="about"
      className={`relative overflow-hidden px-5 py-24 sm:px-8 lg:px-12 ${
        dark ? "bg-[#050B18] text-white" : "bg-white text-slate-900"
      }`}
    >
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
        {/* Left Content */}
        <div>
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
            <Sparkles size={14} />
            About SELFSTUDY
          </span>

          <h2 className="max-w-xl text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            A Better Way to{" "}
            <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
              Manage Your Learning.
            </span>
          </h2>

          <p
            className={`mt-7 max-w-xl text-base leading-8 ${
              dark ? "text-slate-400" : "text-slate-600"
            }`}
          >
            SELFSTUDY is a personal learning platform designed to help you
            take control of your education. Whether you are preparing for
            exams, learning new skills, or exploring different subjects,
            everything you need to organize your learning journey is available
            in one convenient place.
          </p>

          <p
            className={`mt-4 max-w-xl text-base leading-8 ${
              dark ? "text-slate-400" : "text-slate-600"
            }`}
          >
            No fixed subjects. No complicated systems. Just a flexible
            learning space where you can create study plans, stay focused,
            track your progress, and improve at your own pace.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <div
              className={`flex items-center gap-3 rounded-2xl border px-5 py-4 ${
                dark
                  ? "border-white/10 bg-white/[0.03]"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <BookOpenCheck className="text-blue-500" size={24} />
              <div>
                <p className="text-sm font-bold">Any Subject</p>
                <p
                  className={`text-xs ${
                    dark ? "text-slate-500" : "text-slate-500"
                  }`}
                >
                  Learn what you want
                </p>
              </div>
            </div>

            <div
              className={`flex items-center gap-3 rounded-2xl border px-5 py-4 ${
                dark
                  ? "border-white/10 bg-white/[0.03]"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <Rocket className="text-cyan-500" size={24} />
              <div>
                <p className="text-sm font-bold">Your Own Pace</p>
                <p
                  className={`text-xs ${
                    dark ? "text-slate-500" : "text-slate-500"
                  }`}
                >
                  Build your future
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="relative">
          <div
            className={`absolute -inset-5 rounded-[2rem] blur-2xl ${
              dark ? "bg-blue-500/10" : "bg-blue-200/40"
            }`}
          />

          <div
            className={`relative rounded-[2rem] border p-7 shadow-2xl sm:p-9 ${
              dark
                ? "border-white/10 bg-[#0B1A30]"
                : "border-slate-200 bg-white"
            }`}
          >
            <div className="mb-8 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white shadow-lg shadow-blue-500/20">
                <BookOpenCheck size={28} />
              </div>

              <div>
                <h3 className="text-xl font-black tracking-wide">
                  SELFSTUDY
                </h3>
                <p
                  className={`text-xs font-semibold tracking-widest ${
                    dark ? "text-slate-500" : "text-slate-500"
                  }`}
                >
                  YOUR LEARNING SPACE
                </p>
              </div>
            </div>

            <div className="space-y-7">
              {highlights.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="flex gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                        dark
                          ? "bg-blue-500/10 text-blue-400"
                          : "bg-blue-50 text-blue-600"
                      }`}
                    >
                      <Icon size={23} />
                    </div>

                    <div>
                      <h4 className="font-bold">{item.title}</h4>
                      <p
                        className={`mt-2 text-sm leading-6 ${
                          dark ? "text-slate-400" : "text-slate-600"
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className={`mt-9 rounded-2xl border p-5 ${
                dark
                  ? "border-blue-500/20 bg-blue-500/5"
                  : "border-blue-100 bg-blue-50"
              }`}
            >
              <p className="text-center text-sm font-bold">
                LEARN <span className="text-blue-500">•</span> PLAN{" "}
                <span className="text-blue-500">•</span> TRACK{" "}
                <span className="text-blue-500">•</span> ACHIEVE
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
