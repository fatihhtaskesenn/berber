"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Scissors, Calendar, Image as ImageIcon, MapPin } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const MOBILE_TABS = [
  { href: "/", label: "Ana Sayfa", icon: Home, exact: true },
  { href: "/galeri", label: "Galeri", icon: ImageIcon },
  { href: "/randevu", label: "Randevu", icon: Calendar, primary: true },
  { href: "/hizmetler", label: "Hizmetler", icon: Scissors },
  { href: "/iletisim", label: "İletişim", icon: MapPin },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobil alt menü"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-canvas/95 backdrop-blur-md md:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-2">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);

          if (tab.primary) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex flex-col items-center justify-center -mt-4 active:scale-95 transition-transform"
              >
                <span
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-full shadow-md border-2 border-canvas transition-colors",
                    active
                      ? "bg-accent text-white"
                      : "bg-brand text-white hover:bg-brand-hover"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span
                  className={cn(
                    "mt-0.5 text-[10px] font-semibold",
                    active ? "text-accent" : "text-ink"
                  )}
                >
                  {tab.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-1.5 active:scale-95 transition-all",
                active ? "text-ink" : "text-ink-muted hover:text-ink-secondary"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5 transition-colors",
                  active && "text-accent stroke-[2.25]"
                )}
              />
              <span
                className={cn(
                  "text-[10px] leading-none",
                  active ? "font-semibold text-ink" : "font-medium"
                )}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
