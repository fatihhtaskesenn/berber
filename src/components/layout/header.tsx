"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Calendar, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface HeaderProps {
  businessName: string;
  logoPath?: string | null;
  instagramUrl?: string;
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const NAV_LINKS = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/hizmetler", label: "Hizmetler" },
  { href: "/modeller", label: "Saç ve Sakal Modelleri" },
  { href: "/galeri", label: "Galeri" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/iletisim", label: "İletişim" },
];

export function PublicHeader({ businessName, instagramUrl }: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const igHref = instagramUrl || "https://instagram.com/ardaressmi";

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        aria-label={businessName}
        className="relative z-40 bg-transparent"
      >
      <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-6 sm:px-10">
        <nav
          aria-label="Ana menü"
          className="hidden md:flex flex-1 items-center justify-center gap-6 lg:gap-10"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-[15px] lg:text-base font-semibold tracking-wide transition-colors py-1.5 whitespace-nowrap",
                  active
                    ? "text-ink underline underline-offset-8 decoration-accent decoration-2"
                    : "text-ink-secondary hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex shrink-0 items-center justify-end gap-3">
          <a
            href={igHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            title="Instagram (@ardaressmi)"
            className="inline-flex h-12 w-12 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink hover:border-border-strong hover:text-accent transition-colors"
          >
            <InstagramIcon className="h-5 w-5" />
          </a>
          <Link href="/randevu">
            <Button size="lg" className="h-12 px-7 text-base font-semibold">
              <Calendar className="h-4 w-4" />
              Randevu Al
            </Button>
          </Link>
        </div>

        <div className="flex w-full items-center justify-between md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="flex items-center gap-2">
            <a
              href={igHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink hover:text-accent transition-colors"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
            <Link href="/randevu">
              <Button size="md" className="font-semibold">
                <Calendar className="h-4 w-4" />
                Randevu Al
              </Button>
            </Link>
          </div>
        </div>
      </div>

      </header>

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobil menü"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-canvas px-6 py-6 md:hidden"
        >
          <div className="flex items-center justify-between">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              aria-label={businessName}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/ardaresmipng.png"
                alt={businessName}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Menüyü kapat"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-surface text-ink shadow-xs cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav
            aria-label="Mobil menü linkleri"
            className="flex flex-col items-center justify-center gap-5 my-auto"
          >
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "font-display text-3xl font-semibold tracking-tight transition-colors py-1",
                    active
                      ? "text-ink underline underline-offset-8 decoration-accent decoration-2"
                      : "text-ink-secondary hover:text-ink"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-border-subtle pt-5">
            <Link
              href="/randevu"
              onClick={() => setMobileOpen(false)}
              className="block"
            >
              <Button size="lg" className="w-full h-12 text-base font-semibold">
                <Calendar className="h-4 w-4" />
                Online Randevu Al
              </Button>
            </Link>
            <a
              href={igHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-border-subtle bg-surface py-3 text-sm font-medium text-ink hover:border-border-strong transition-colors"
            >
              <InstagramIcon className="h-4 w-4 text-accent" />
              <span>@ardaressmi Instagram</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" />
            </a>
          </div>
        </div>
      )}
    </>
  );
}
