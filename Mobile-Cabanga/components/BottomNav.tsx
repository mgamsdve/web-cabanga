"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { BookIcon, CalendarIcon, HomeIcon, SunIcon, UserIcon } from "@/utils/icons";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/diary", label: "Diary", icon: BookIcon },
  { href: "/schedule", label: "Schedule", icon: CalendarIcon },
  { href: "/holidays", label: "Holidays", icon: SunIcon },
  { href: "/profile", label: "Profile", icon: UserIcon },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-xl px-4 pb-4">
      <div className="grid grid-cols-5 rounded-[28px] border border-line/70 bg-panel/95 px-2 py-2 shadow-soft backdrop-blur">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;

          return (
            <Link
              aria-current={isActive ? "page" : undefined}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-xs text-muted transition hover:text-ink"
              href={href}
              key={href}
            >
              <Icon className={isActive ? "text-accent" : "text-muted"} size={20} />
              <span className="sr-only">{label}</span>
              <span
                className={`h-1 w-1 rounded-full transition ${isActive ? "bg-accent opacity-100" : "bg-transparent opacity-0"}`}
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
