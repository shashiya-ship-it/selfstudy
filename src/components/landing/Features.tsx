
import {
  BookOpen,
  CalendarDays,
  Clock3,
  TrendingUp,
  Target,
  Brain,
  ArrowUpRight,
} from "lucide-react";

type FeaturesProps = {
  dark: boolean;
};

const features = [
  {
    icon: BookOpen,
    title: "Smart Study Space",
    description:
      "Organize all your subjects, notes, and learning materials in one convenient place.",
    number: "01",
  },
  {
    icon: CalendarDays,
    title: "Study Planner",
    description:
      "Create your own study schedule and stay on track with your daily learning goals.",
    number: "02",
  },
  {
    icon: Clock3,
    title: "Focus Timer",
    description:
      "Improve your concentration and productivity with focused study sessions and scheduled breaks.",
    number: "03",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    description:
      "Monitor your learning journey through progress charts, statistics, and useful insights.",
    number: "04",
  },
  {
    icon: Target,
    title: "Personal Goals",
    description:
      "Set your own learning goals and turn them into daily achievements.",
    number: "05",
  },
  {
    icon: Brain,
    title: "Better Learning",
    description:
      "Build effective study habits and get the most out of every learning session.",
    number: "06",
  },
];

export default function Features({ dark }: FeaturesProps) {
  return (
    <section id="features" className="px-6 py-28 lg:px-16">
      <div className="mx-auto max-w-[1200px]">
        {/* SECTION HEADER */}
        <div className="mx-auto mb-16 max-w-[700px] text-center">
          <span className="text-xs font-bold tracking-[3px] text-blue-500">
            EVERYTHING YOU NEED TO LEARN BETTER
          </span>

          <h2 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
            Everything You Need
            <span className="block text-blue-500">
              For Smarter Learning.
            </span>
          </h2>

          <p
            className={`mt-5 leading-7 ${
              dark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Discover powerful tools designed to organize your learning
            activities, improve productivity, and help you achieve your goals.
          </p>
        </div>

        {/* FEATURE CARDS */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.number}
              className={`group relative overflow-hidden rounded-3xl border p-8 transition duration-300 hover:-translate-y-2 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/5 ${
                dark
                  ? "border-white/[0.08] bg-white/[0.035]"
                  : "border-slate-200 bg-white shadow-sm"
              }`}
            >
              {/* BACKGROUND NUMBER */}
              <span
                className={`pointer-events-none absolute -right-2 -top-5 text-8xl font-black opacity-[0.035] ${
                  dark ? "text-white" : "text-slate-900"
                }`}
              >
                {feature.number}
              </span>

              {/* ICON */}
              <div className="relative mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500 transition duration-300 group-hover:bg-blue-600 group-hover:text-white">
                <feature.icon size={26} />
              </div>

              {/* CONTENT */}
              <h3 className="text-xl font-bold">
                {feature.title}
              </h3>

              <p
                className={`mt-4 text-sm leading-7 ${
                  dark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {feature.description}
              </p>

              {/* FOOTER */}
              <div className="mt-7 flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[2px] text-blue-500">
                  FEATURE {feature.number}
                </span>

                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-500/20 text-blue-500 transition group-hover:border-blue-500 group-hover:bg-blue-600 group-hover:text-white">
                  <ArrowUpRight size={17} />
                </div>
              </div>

              {/* BOTTOM ACCENT */}
              <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500 group-hover:w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
