
"use client";

import { useEffect, useState } from "react";

export function useTheme() {
  const [dark, setDark] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("selfstudy-theme");

    if (savedTheme === "light") {
      setDark(false);
    } else {
      setDark(true);
    }

    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("selfstudy-theme", dark ? "dark" : "light");
  }, [dark, mounted]);

  const toggleTheme = () => {
    setDark((current) => !current);
  };

  return {
    dark,
    toggleTheme,
    mounted,
  };
}
