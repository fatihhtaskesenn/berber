"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Calendar, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface HeaderProps {
  businessName: string;
  logoPath?: string | null;
  instagramUrl?: string;
  tiktokUrl?: string;
  whatsapp?: string;
}

function InstagramIcon({ className }: { className?: string }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="50%" stopColor="#DD2A7B" />
          <stop offset="100%" stopColor="#8134AF" />
        </linearGradient>
      </defs>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" stroke={`url(#${gradId})`} />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke={`url(#${gradId})`} />
      <circle cx="17.5" cy="6.5" r="0.8" fill="#DD2A7B" stroke="none" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"
        stroke="#25F4EE"
        transform="translate(-0.7, -0.5)"
      />
      <path
        d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"
        stroke="#FE2C55"
        transform="translate(0.7, 0.5)"
      />
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" stroke="currentColor" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#25D366"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path
        d="M9.5 9.2c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .4-.1.6l-.4.5c-.1.1-.1.3 0 .5.4.7 1 1.3 1.7 1.7.2.1.4.1.5 0l.5-.4c.2-.1.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.5c0 .2 0 .4-.4.6-.5.3-1.4.5-2.6 0-1.4-.6-2.7-1.9-3.3-3.3-.5-1.2-.3-2.1 0-2.6z"
        fill="#25D366"
        stroke="none"
      />
    </svg>
  );
}

const NAV_LINKS = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/hizmetler", label: "Hizmetler" },
  { href: "/galeri", label: "Galeri" },
  { href: "/iletisim", label: "İletişim" },
];

export function PublicHeader({
  businessName,
  instagramUrl,
  tiktokUrl,
  whatsapp,
}: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const igHref = instagramUrl || "https://instagram.com/ardaressmi";
  const tiktokHref = tiktokUrl || "https://www.tiktok.com/@ardaressmidesigner";
  const waDigits = (whatsapp || "905397233407").replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;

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

        <div className="hidden md:flex shrink-0 items-center justify-end gap-2.5">
          <a
            href={igHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            title="Instagram (@ardaressmi)"
            className="inline-flex h-12 w-12 items-center justify-center rounded-md border border-[#DD2A7B]/25 bg-surface text-ink hover:border-[#DD2A7B]/55 hover:bg-[#DD2A7B]/5 transition-colors"
          >
            <InstagramIcon className="h-6 w-6" />
          </a>
          <a
            href={tiktokHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
            title="TikTok (@ardaressmidesigner)"
            className="inline-flex h-12 w-12 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink hover:border-[#FE2C55]/45 hover:bg-[#25F4EE]/5 transition-colors"
          >
            <TikTokIcon className="h-6 w-6" />
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            title="WhatsApp"
            className="inline-flex h-12 w-12 items-center justify-center rounded-md border border-[#25D366]/30 bg-surface text-ink hover:border-[#25D366]/60 hover:bg-[#25D366]/5 transition-colors"
          >
            <WhatsAppIcon className="h-6 w-6" />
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

          <div className="flex items-center gap-1.5">
            <a
              href={igHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#DD2A7B]/25 bg-surface text-ink hover:border-[#DD2A7B]/55 transition-colors"
            >
              <InstagramIcon className="h-5 w-5" />
            </a>
            <a
              href={tiktokHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink hover:border-[#FE2C55]/45 transition-colors"
            >
              <TikTokIcon className="h-5 w-5" />
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#25D366]/30 bg-surface text-ink hover:border-[#25D366]/60 transition-colors"
            >
              <WhatsAppIcon className="h-5 w-5" />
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
            <div className="grid grid-cols-3 gap-2">
              <a
                href={igHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-surface py-2.5 text-xs font-medium text-ink hover:border-border-strong transition-colors"
              >
                <InstagramIcon className="h-4 w-4 text-accent" />
                <span>Instagram</span>
                <ArrowUpRight className="h-3 w-3 text-ink-muted" />
              </a>
              <a
                href={tiktokHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-surface py-2.5 text-xs font-medium text-ink hover:border-border-strong transition-colors"
              >
                <TikTokIcon className="h-4 w-4 text-accent" />
                <span>TikTok</span>
                <ArrowUpRight className="h-3 w-3 text-ink-muted" />
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-surface py-2.5 text-xs font-medium text-ink hover:border-border-strong transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4 text-accent" />
                <span>WhatsApp</span>
                <ArrowUpRight className="h-3 w-3 text-ink-muted" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
