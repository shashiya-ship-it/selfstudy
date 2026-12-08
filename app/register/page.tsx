
"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import RegisterForm from "@/components/auth/RegisterForm";
import { useTheme } from "@/hooks/useTheme";

export default function RegisterPage() {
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
        <RegisterForm dark={dark} />
      </main>

      <Footer dark={dark} />
    </div>
  );
}
