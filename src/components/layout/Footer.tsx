
import Link from "next/link";
import { Mail } from "lucide-react";
import Logo from "@/components/ui/Logo";

type FooterProps = {
  dark: boolean;
};

export default function Footer({ dark }: FooterProps) {
  const platformLinks = [
    { name: "Features", href: "/features" },
    { name: "How It Works", href: "/how-it-works" },
    { name: "Dashboard", href: "/dashboard" },
  ];

  const accountLinks = [
    { name: "Sign In", href: "/login" },
    { name: "Create Account", href: "/register" },
  ];

  return (
    <footer
      className={`border-t ${
        dark
          ? "border-white/[0.07] bg-[#030814]"
          : "border-slate-200 bg-slate-50"
      }`}
    >
      <div className="mx-auto max-w-[1400px] px-6 py-16 lg:px-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* BRAND */}
          <div className="lg:col-span-2">
            <Logo dark={dark} />

            <p
              className={`mt-5 max-w-md text-sm leading-7 ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Plan your studies with ease. Organize your subjects, set personal
              study goals, and track your progress. Everything you need to
              manage your learning journey in one personal space.
            </p>

            <p className="mt-5 text-xs font-bold tracking-wider text-blue-500">
              LEARN • PLAN • TRACK • ACHIEVE
            </p>
          </div>

          {/* PLATFORM */}
          <div>
            <h3
              className={`mb-5 text-sm font-bold ${
                dark ? "text-white" : "text-slate-900"
              }`}
            >
              Platform
            </h3>

            <ul className="space-y-4">
              {platformLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`text-sm transition hover:text-blue-500 ${
                      dark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ACCOUNT */}
          <div>
            <h3
              className={`mb-5 text-sm font-bold ${
                dark ? "text-white" : "text-slate-900"
              }`}
            >
              Account
            </h3>

            <ul className="space-y-4">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`text-sm transition hover:text-blue-500 ${
                      dark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}

              <li>
                <Link
                  href="/about"
                  className={`text-sm transition hover:text-blue-500 ${
                    dark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  About Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* BOTTOM */}
        <div
          className={`mt-14 flex flex-col gap-5 border-t pt-7 sm:flex-row sm:items-center sm:justify-between ${
            dark ? "border-white/[0.07]" : "border-slate-200"
          }`}
        >
          <p
            className={`text-xs ${
              dark ? "text-slate-500" : "text-slate-500"
            }`}
          >
            © 2026 SELFSTUDY. All rights reserved.
          </p>

          <div className="flex items-center gap-5">
            <Link
              href="/about"
              className={`text-xs transition hover:text-blue-500 ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              About Us
            </Link>

            <a
              href="mailto:support@selfstudy.com"
              className={`flex items-center gap-2 text-xs transition hover:text-blue-500 ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <Mail size={14} />
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
