"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ClipboardCheck, Dumbbell, Flame, HeartPulse, Home, Settings2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { calcStreak } from "@/lib/streak";
import { useWorkoutLogs } from "@/lib/data";

const nav = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/log", label: "Log", icon: ClipboardCheck },
  { href: "/exercises", label: "Library", icon: Dumbbell },
  { href: "/progress", label: "Progress", icon: BarChart3 },
  { href: "/recovery", label: "Recover", icon: HeartPulse },
  { href: "/settings", label: "Settings", icon: Settings2 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: logs = [] } = useWorkoutLogs();
  const streak = calcStreak(logs);

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <header className="app-header">
        <div className="app-header-inner">
          <Logo />
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`desktop-nav-link ${active ? "is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={15} />
                  <span className="nav-text">
                    <span>{item.label}</span>
                  </span>
                </Link>
              );
            })}
          </nav>
          <div className="shell-status" aria-label="Storage status">
            <span>Storage</span>
            <strong>Neon</strong>
            <small>Private profile sync</small>
          </div>
          <div className={`streak-pill ${streak > 0 ? "is-active" : ""}`}>
            <Flame size={14} />
            <span>{streak} day streak</span>
          </div>
        </div>
      </header>
      <main className="app-main">{children}</main>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={`mobile-nav-link ${active ? "is-active" : ""}`}>
              <Icon size={17} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
