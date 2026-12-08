
import { Sparkles } from "lucide-react";

type StudySummaryProps = {
  userName: string;
};

export default function StudySummary({
  userName,
}: StudySummaryProps) {
  const firstName = userName.trim().split(" ")[0] || "Student";

  return (
    <section className="relative overflow-hidden rounded-2xl border border-blue-500/20 bg-gradient-to-br from-[#10264A] via-[#0D1B34] to-[#0B1628] p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="relative z-10">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-300">
          <Sparkles size={14} />
          Your Overview
        </div>

        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          Study Summary
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
          Welcome back, {firstName}. Here is an overview of your learning
          activity and study progress.
        </p>
      </div>
    </section>
  );
}
