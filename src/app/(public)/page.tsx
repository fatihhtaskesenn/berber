import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IntroHeroVideo } from "@/components/public/intro-hero-video";
import { InstagramReelsSection } from "@/components/public/instagram-reels-section";
import { GalleryFilmstrip } from "@/components/public/gallery-filmstrip";
import { getLatestInstagramReels } from "@/lib/data/instagram";
import {
  getBusinessSettings,
  getVisibleGalleryImages,
} from "@/lib/data/public";
import { DAY_LABELS_TR, DAY_ORDER } from "@/lib/utils/format";

export default async function HomePage() {
  const [{ settings }, gallery, reels] = await Promise.all([
    getBusinessSettings(),
    getVisibleGalleryImages(),
    getLatestInstagramReels(4),
  ]);

  return (
    <div>
      {/* Full-width Intro Video directly under Navbar */}
      <IntroHeroVideo />

      {/* Hero Text, Reels & CTA Section */}
      <section className="border-b border-border-subtle bg-canvas">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-16 sm:px-6 md:pt-6 md:pb-20 space-y-10">
          <div className="mx-auto max-w-4xl text-center space-y-5">
            <h1 className="font-display text-4xl font-bold leading-[1.12] text-ink sm:text-5xl lg:text-6xl">
              {settings.hero_title}
            </h1>
            <p className="mx-auto max-w-2xl text-base text-ink-secondary sm:text-lg leading-relaxed">
              {settings.hero_subtitle}
            </p>
          </div>

          <InstagramReelsSection
            reels={reels}
            instagramUrl={settings.instagram}
          />

          <div className="space-y-4 text-center">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/randevu">
                <Button size="lg">
                  <Calendar className="h-4 w-4" />
                  Online Randevu Al
                </Button>
              </Link>
              <Link href="/hizmetler">
                <Button variant="outline" size="lg">
                  Hizmetleri İncele
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 pt-1 text-sm text-ink-secondary">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" />
                <span>Steril Ekipman</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" />
                <span>Dakik Randevu Sistemi</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" />
                <span>Kişiye Özel Kesim</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Strip */}
      <section className="border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Yaklaşımımız
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
                {settings.about_title}
              </h2>
            </div>
            <div className="space-y-4 md:col-span-7">
              <p className="text-base text-ink-secondary leading-relaxed">
                {settings.about_content}
              </p>
              <Link
                href="/hakkimizda"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent transition-colors"
              >
                Hikayemizi okuyun
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Infinite Gallery Filmstrip */}
      <GalleryFilmstrip images={gallery} />

      {/* Hours, Location & CTA */}
      <section className="bg-canvas">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-8 md:grid-cols-2">
            <Card>
              <CardContent className="p-7 space-y-5">
                <div className="flex items-center gap-2 text-accent">
                  <Clock className="h-5 w-5" />
                  <h2 className="font-display text-2xl font-bold text-ink">
                    Çalışma Saatleri
                  </h2>
                </div>
                <ul className="divide-y divide-border-subtle text-sm">
                  {DAY_ORDER.map((dayKey) => {
                    const day = settings.working_hours[dayKey];
                    return (
                      <li
                        key={dayKey}
                        className="flex items-center justify-between py-2.5"
                      >
                        <span className="text-ink-secondary">
                          {DAY_LABELS_TR[dayKey]}
                        </span>
                        <span className="font-medium text-ink">
                          {day?.is_open
                            ? `${day.open} – ${day.close}`
                            : "Kapalı"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>

            <Card className="flex flex-col justify-between">
              <CardContent className="p-7 space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-accent">
                    <MapPin className="h-5 w-5" />
                    <h2 className="font-display text-2xl font-bold text-ink">
                      Konum & İletişim
                    </h2>
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {settings.address}
                  </p>
                </div>

                <div className="space-y-3 text-sm">
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2.5 text-ink hover:text-accent transition-colors"
                  >
                    <Phone className="h-4 w-4 text-accent" />
                    <span>{settings.phone}</span>
                  </a>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link href="/randevu">
                    <Button size="lg">
                      <Calendar className="h-4 w-4" />
                      Randevu Oluştur
                    </Button>
                  </Link>
                  {settings.maps_url && (
                    <a
                      href={settings.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline" size="lg">
                        Haritada Aç
                      </Button>
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
