
"use client";

import {
  UserPlus,
  BookOpen,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

type HowItWorksProps = {
  dark: boolean;
};

const steps = [
  {
    number: "01",
    title: "Create Your Account",
    description:
      "Sign up for free and create your personal learning space. Your learning journey starts here.",
    icon: UserPlus,
    points: ["Quick registration", "Personal dashboard"],
  },
  {
    number: "02",
    title: "Organize Your Studies",
    description:
      "Add any subjects, create study plans, manage daily tasks, and organize all your learning materials in one place.",
    icon: BookOpen,
    points: ["Add unlimited subjects", "Plan your study sessions"],
  },
  {
    number: "03",
    title: "Track Your Progress",
    description:
      "Monitor your study activities, achieve your personal goals, and continuously improve your learning performance.",
    icon: TrendingUp,
    points: ["Visual progress tracking", "Celebrate achievements"],
  },
];

export default function HowItWorks({ dark }: HowItWorksProps) {
  return (
    <section
      id="how-it-works"
      className={`relative overflow-hidden px-5 py-24 sm:px-8 lg:px-12 ${
        dark ? "bg-[#071225] text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      <div className="pointer-events-none absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-500/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Simple Process
          </span>

          <h2 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
            Start Learning in{" "}
            <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
              Three Steps
            </span>
          </h2>

          <p
            className={`mt-5 text-base leading-8 ${
              dark ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Everything you need to organize your learning journey, all in one
            simple and powerful platform.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.number} className="relative">
                <div
                  className={`group relative h-full overflow-hidden rounded-3xl border p-8 transition duration-300 hover:-translate-y-2 ${
                    dark
                      ? "border-white/10 bg-[#0B1A30] hover:border-blue-500/40 hover:shadow-2xl hover:shadow-blue-950/40"
                      : "border-slate-200 bg-white hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-100/60"
                  }`}
                >
                  <div className="mb-8 flex items-center justify-between">
                    <span className="text-5xl font-black tracking-tighter text-blue-500/20">
                      {step.number}
                    </span>

                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white shadow-lg shadow-blue-500/20 transition duration-300 group-hover:rotate-6 group-hover:scale-110">
                      <Icon size={27} />
                    </div>
                  </div>

                  <h3 className="mb-4 text-xl font-bold">{step.title}</h3>

                  <p
                    className={`min-h-[84px] text-sm leading-7 ${
                      dark ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    {step.description}
                  </p>

                  <div
                    className={`my-7 h-px ${
                      dark ? "bg-white/10" : "bg-slate-100"
                    }`}
                  />

                  <div className="space-y-3">
                    {step.points.map((point) => (
                      <div
                        key={point}
                        className="flex items-center gap-3 text-sm"
                      >
                        <CheckCircle2
                          size={17}
                          className="shrink-0 text-cyan-500"
                        />
                        <span
                          className={
                            dark ? "text-slate-300" : "text-slate-700"
                          }
                        >
                          {point}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {index !== steps.length - 1 && (
                  <div className="absolute -right-5 top-1/2 z-10 hidden -translate-y-1/2 md:flex">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                        dark
                          ? "border-white/10 bg-[#071225] text-blue-400"
                          : "border-slate-200 bg-white text-blue-500"
                      }`}
                    >
                      <ArrowRight size={18} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div
          className={`mt-12 rounded-3xl border p-7 text-center sm:p-10 ${
            dark
              ? "border-blue-500/20 bg-gradient-to-r from-blue-950/50 to-cyan-950/30"
              : "border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50"
          }`}
        >
          <h3 className="text-xl font-bold sm:text-2xl">
            Your Learning Journey Starts Here.
          </h3>
          <p
            className={`mt-3 text-sm ${
              dark ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Take control of your time, organize your knowledge, and achieve
            more with every study session.
          </p>
        </div>
      </div>
    </section>
  );
}
