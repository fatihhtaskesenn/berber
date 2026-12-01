import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Award, ShieldCheck, Sparkles } from "lucide-react";
import { getBusinessSettings } from "@/lib/data/public";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "İşletmemizin hikayesi, ustalık anlayışımız ve hijyen standartlarımız.",
};

export default async function AboutPage() {
  const { settings } = await getBusinessSettings();

  const pillars = [
    {
      icon: Award,
      title: "Ustalık & Deneyim",
      text: "Klasik berberlik geleneğini güncel kesim ve şekillendirme teknikleriyle birleştiriyoruz.",
    },
    {
      icon: ShieldCheck,
      title: "Hijyen Standartları",
      text: "Her misafirimiz öncesinde tüm makas, tarak ve yüzeyler titizlikle sterilize edilir.",
    },
    {
      icon: Sparkles,
      title: "Sakin Atmosfer",
      text: "Beklemeden, randevu saatinizde karşılanacağınız huzurlu ve özenli bir bakım deneyimi.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-14">
      <div className="max-w-3xl space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Hakkımızda
        </p>
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
          {settings.about_title}
        </h1>
        <p className="text-base text-ink-secondary leading-relaxed whitespace-pre-line">
          {settings.about_content}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardContent className="p-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  {item.title}
                </h2>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {item.text}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="bg-muted/60">
        <CardContent className="p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-ink">
              Zamanınızı Planlayın
            </h2>
            <p className="text-sm text-ink-secondary">
              Size en uygun gün ve saati seçerek hemen randevunuzu oluşturun.
            </p>
          </div>
          <Link href="/randevu">
            <Button size="lg">
              <Calendar className="h-4 w-4" />
              Randevu Al
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
