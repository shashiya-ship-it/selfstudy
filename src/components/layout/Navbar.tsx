
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ArrowRight, LogOut } from "lucide-react";

import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { createClient } from "@/lib/supabase/client";

type NavbarProps = {
  dark: boolean;
  onThemeToggle: () => void;
};

const publicNavLinks = [
  { name: "Home", href: "/" },
  { name: "Features", href: "/features" },
  { name: "How It Works", href: "/how-it-works" },
  { name: "About", href: "/about" },
];

export default function Navbar({
  dark,
  onThemeToggle,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [supabase] = useState(() => createClient());

  const [mobileMenu, setMobileMenu] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [currentHash, setCurrentHash] = useState("");

  // TRACK CURRENT HASH
  useEffect(() => {
    const updateHash = () => {
      setCurrentHash(window.location.hash);
    };

    updateHash();

    window.addEventListener("hashchange", updateHash);

    return () => {
      window.removeEventListener("hashchange", updateHash);
    };
  }, []);

  // NAVIGATION LINKS
  const navLinks = isLoggedIn
    ? [
        publicNavLinks[0],
        { name: "Dashboard", href: "/#dashboard" },
        ...publicNavLinks.slice(1),
      ]
    : publicNavLinks;

  // CHECK AUTHENTICATION
  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (active) {
        setIsLoggedIn(!!session);
        setAuthReady(true);
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setIsLoggedIn(!!session);
        setAuthReady(true);
      }
    });

    checkAuth();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  // HANDLE NAVIGATION
  const handleNavigation = (
    e: React.MouseEvent<HTMLAnchorElement>,
    linkName: string
  ) => {
    if (linkName === "Dashboard") {
      e.preventDefault();
      setMobileMenu(false);

      if (pathname === "/") {
        if (window.location.hash !== "#dashboard") {
          window.location.hash = "dashboard";
        }
      } else {
        window.location.href = "/#dashboard";
      }

      return;
    }

    if (linkName === "Home" && pathname === "/") {
      e.preventDefault();
      setMobileMenu(false);

      if (window.location.hash) {
        window.location.hash = "";
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  // SIGN OUT
  const handleSignOut = async () => {
    setSigningOut(true);
    setMobileMenu(false);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setSigningOut(false);
      return;
    }

    setIsLoggedIn(false);
    setCurrentHash("");
    router.replace("/");
    router.refresh();
  };

  return (
    <header
      className={`fixed top-0 z-50 w-full border-b backdrop-blur-xl ${
        dark
          ? "border-white/[0.07] bg-[#050B18]/90"
          : "border-slate-200 bg-white/90"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between px-6 lg:px-16">

        {/* LOGO */}
        <Logo dark={dark} />

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => {
            const active =
              link.name === "Dashboard"
                ? pathname === "/" && currentHash === "#dashboard"
                : link.name === "Home"
                ? pathname === "/" && currentHash !== "#dashboard"
                : pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={(e) =>
                  handleNavigation(e, link.name)
                }
                className={`text-sm font-semibold transition ${
                  active
                    ? "text-blue-500"
                    : dark
                    ? "text-slate-300 hover:text-blue-400"
                    : "text-slate-600 hover:text-blue-600"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* DESKTOP RIGHT ACTIONS */}
        <div className="hidden items-center gap-4 lg:flex">
          <ThemeToggle
            dark={dark}
            onToggle={onThemeToggle}
          />

          {authReady && (
            <>
              {!isLoggedIn ? (
                <>
                  <Link
                    href="/login"
                    className={`text-sm font-bold transition hover:text-blue-500 ${
                      dark ? "text-slate-300" : "text-slate-700"
                    }`}
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/register"
                    className="group flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
                  >
                    Get Started
                    <ArrowRight
                      size={16}
                      className="transition group-hover:translate-x-1"
                    />
                  </Link>
                </>
              ) : (
                <button
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-bold transition disabled:opacity-60 ${
                    dark
                      ? "border-white/10 text-slate-300 hover:border-red-500/40 hover:text-red-400"
                      : "border-slate-200 text-slate-700 hover:border-red-300 hover:text-red-500"
                  }`}
                >
                  <LogOut size={16} />
                  {signingOut ? "Signing Out..." : "Sign Out"}
                </button>
              )}
            </>
          )}
        </div>

        {/* MOBILE ACTIONS */}
        <div className="flex items-center gap-3 lg:hidden">
          <ThemeToggle
            dark={dark}
            onToggle={onThemeToggle}
            compact
          />

          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className={`rounded-lg p-2 ${
              dark
                ? "text-white hover:bg-white/10"
                : "text-slate-800 hover:bg-slate-100"
            }`}
            aria-label="Toggle menu"
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {mobileMenu && (
        <div
          className={`border-t px-6 py-6 lg:hidden ${
            dark
              ? "border-white/10 bg-[#08111F]"
              : "border-slate-200 bg-white"
          }`}
        >
          <nav className="flex flex-col gap-5">
            {navLinks.map((link) => {
              const active =
                link.name === "Dashboard"
                  ? pathname === "/" && currentHash === "#dashboard"
                  : link.name === "Home"
                  ? pathname === "/" && currentHash !== "#dashboard"
                  : pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={(e) =>
                    handleNavigation(e, link.name)
                  }
                  className={`text-sm font-semibold ${
                    active
                      ? "text-blue-500"
                      : dark
                      ? "text-slate-300"
                      : "text-slate-700"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            {authReady && (
              <>
                <div className="my-1 border-t border-slate-500/20" />

                {!isLoggedIn ? (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenu(false)}
                      className={`text-sm font-bold ${
                        dark ? "text-slate-300" : "text-slate-700"
                      }`}
                    >
                      Sign In
                    </Link>

                    <Link
                      href="/register"
                      onClick={() => setMobileMenu(false)}
                      className="rounded-xl bg-blue-600 px-5 py-3 text-center text-sm font-bold text-white"
                    >
                      Get Started
                    </Link>
                  </>
                ) : (
                  <button
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex items-center justify-center gap-2 rounded-xl border border-red-500/30 px-5 py-3 text-sm font-bold text-red-400 transition hover:bg-red-500/10 disabled:opacity-60"
                  >
                    <LogOut size={17} />
                    {signingOut ? "Signing Out..." : "Sign Out"}
                  </button>
                )}
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
