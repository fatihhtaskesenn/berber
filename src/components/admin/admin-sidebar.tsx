"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Scissors,
  Image as ImageIcon,
  FileText,
  Mail,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { logoutAdminAction } from "@/app/actions/admin";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";

const ADMIN_NAV = [
  { href: "/admin/randevular", label: "Randevular", icon: CalendarDays },
  { href: "/admin/hizmetler", label: "Hizmetler", icon: Scissors },
  { href: "/admin/galeri", label: "Galeri", icon: ImageIcon },
  { href: "/admin/site-icerikleri", label: "Siteyi Özelleştir", icon: FileText },
  { href: "/admin/mesajlar", label: "Mesajlar", icon: Mail },
  { href: "/admin/ayarlar", label: "Ayarlar", icon: Settings },
];

export function AdminSidebar({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname();

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/admin/randevular" aria-label="Yönetim Paneli" className="flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/ardaresmipng.png"
              alt="Logo"
              className="h-9 w-auto object-contain"
            />
          </Link>
        </div>

        <nav aria-label="Admin menüsü" className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand text-white"
                    : "text-ink-secondary hover:bg-muted hover:text-ink"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-border-subtle pt-4">
        {userEmail && (
          <p className="truncate px-2 text-xs text-ink-muted">{userEmail}</p>
        )}
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-ink-secondary hover:bg-muted hover:text-ink transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Siteyi Görüntüle
        </Link>
        <form action={logoutAdminAction}>
          <Button
            type="submit"
            variant="outline"
            size="sm"
            className="w-full justify-start"
          >
            <LogOut className="h-4 w-4" />
            Çıkış Yap
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <aside className="hidden lg:block w-64 shrink-0 border-r border-border-subtle bg-surface min-h-screen sticky top-0 h-screen">
      {navContent}
    </aside>
  );
}
