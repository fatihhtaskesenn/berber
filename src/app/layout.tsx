import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans-body",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif-display",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#faf8f5",
};

export const metadata: Metadata = {
  title: {
    default: "arda ressmi | Modern Erkek Bakımı & Online Randevu",
    template: "%s | arda ressmi",
  },
  description:
    "Kişiye özel saç kesimi, sakal tasarımı ve geleneksel sıcak havlu ritüeli. Saniyeler içinde online randevunuzu oluşturun.",
  icons: {
    icon: [{ url: "/arda512x512.png", type: "image/png", sizes: "512x512" }],
    shortcut: "/arda512x512.png",
    apple: [{ url: "/arda512x512.png", sizes: "512x512", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "arda ressmi",
    statusBarStyle: "default",
  },
  openGraph: {
    title: "arda ressmi | Modern Erkek Bakımı",
    description:
      "Kişiye özel saç kesimi, sakal tasarımı ve online randevu deneyimi.",
    locale: "tr_TR",
    type: "website",
    images: [
      {
        url: "/arda512x512.png",
        width: 512,
        height: 512,
        alt: "arda ressmi",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${plusJakarta.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-ink">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
