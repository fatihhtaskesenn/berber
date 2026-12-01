"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Scissors,
  Image as ImageIcon,
  FileText,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { logoutAdminAction } from "@/app/actions/admin";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/randevular", label: "Randevular", icon: CalendarDays },
  { href: "/admin/hizmetler", label: "Hizmetler", icon: Scissors },
  { href: "/admin/galeri", label: "Galeri", icon: ImageIcon },
  { href: "/admin/site-icerikleri", label: "Site İçerikleri", icon: FileText },
  { href: "/admin/mesajlar", label: "Mesajlar", icon: Mail },
  { href: "/admin/ayarlar", label: "Ayarlar", icon: Settings },
];

export function AdminSidebar({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/admin" aria-label="Yönetim Paneli" className="flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/ardaresmipng.png"
              alt="Logo"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Menüyü kapat"
            className="lg:hidden p-1.5 text-ink-secondary hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin menüsü" className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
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
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border-subtle bg-surface px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Menüyü aç"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle text-ink cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/ardaresmipng.png"
          alt="Logo"
          className="h-8 w-auto object-contain"
        />
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-border-subtle bg-surface min-h-screen sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-50 w-64 max-w-[80vw] bg-surface h-full shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
