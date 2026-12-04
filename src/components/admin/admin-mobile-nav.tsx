"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Mail,
  Palette,
  CalendarDays,
  Scissors,
  Image as ImageIcon,
  Settings,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

const ADMIN_MOBILE_TABS = [
  { href: "/admin/mesajlar", label: "Mesajlar", icon: Mail },
  { href: "/admin/site-icerikleri", label: "Özelleştir", icon: Palette },
  { href: "/admin/hizmetler", label: "Hizmetler", icon: Scissors },
  {
    href: "/admin/randevular",
    label: "Randevular",
    icon: CalendarDays,
    primary: true,
  },
  { href: "/admin/galeri", label: "Galeri", icon: ImageIcon },
  { href: "/admin/ayarlar", label: "Ayarlar", icon: Settings },
  { href: "/", label: "Siteyi Gör", icon: ExternalLink },
];

export function AdminMobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin mobil alt menü"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-surface/95 backdrop-blur-md lg:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-7 items-center px-1">
        {ADMIN_MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.href !== "/" && pathname.startsWith(tab.href);

          if (tab.primary) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex flex-col items-center justify-center -mt-4 active:scale-95 transition-transform"
              >
                <span
                  className={cn(
                    "flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full shadow-md border-2 border-surface transition-colors",
                    active
                      ? "bg-accent text-white"
                      : "bg-brand text-white hover:bg-brand-hover"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span
                  className={cn(
                    "mt-0.5 text-[9.5px] sm:text-[10px] font-semibold whitespace-nowrap",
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
                  "h-4 w-4 sm:h-5 sm:w-5 transition-colors",
                  active && "text-accent stroke-[2.25]"
                )}
              />
              <span
                className={cn(
                  "text-[9.5px] sm:text-[10px] leading-none whitespace-nowrap",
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
