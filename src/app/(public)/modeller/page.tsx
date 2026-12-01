import type { Metadata } from "next";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ModelsShowcase,
  type BeardModelItem,
  type HairModelItem,
} from "@/components/public/models-showcase";

export const metadata: Metadata = {
  title: "Saç ve Sakal Modelleri",
  description:
    "Kısa, orta, dalgalı, kıvırcık ve uzun saç modelleri ile farklı sakal tasarımlarını inceleyin.",
};

const HAIR_MODELS: HairModelItem[] = [
  {
    id: "sac-1",
    title: "Katlı Mullet",
    style: "uzun",
    styleLabel: "Uzun",
    src: "/media/models/saclar/sac-1.png",
  },
  {
    id: "sac-2",
    title: "Yandan Ayrık Dalgalı",
    style: "dalgali",
    styleLabel: "Dalgalı",
    src: "/media/models/saclar/sac-2.png",
  },
  {
    id: "sac-3",
    title: "Buzz Cut",
    style: "kisa",
    styleLabel: "Kısa",
    src: "/media/models/saclar/sac-3.png",
  },
  {
    id: "sac-4",
    title: "French Crop",
    style: "kisa",
    styleLabel: "Kısa",
    src: "/media/models/saclar/sac-4.png",
  },
  {
    id: "sac-5",
    title: "Kısa Taper",
    style: "kisa",
    styleLabel: "Kısa",
    src: "/media/models/saclar/sac-5.png",
  },
  {
    id: "sac-6",
    title: "Dokulu Kısa Crop",
    style: "kisa",
    styleLabel: "Kısa",
    src: "/media/models/saclar/sac-6.png",
  },
  {
    id: "sac-7",
    title: "Kıvırcık Fringe",
    style: "kivircik",
    styleLabel: "Kıvırcık",
    src: "/media/models/saclar/sac-7.png",
  },
  {
    id: "sac-8",
    title: "Doğal Kıvırcık",
    style: "kivircik",
    styleLabel: "Kıvırcık",
    src: "/media/models/saclar/sac-8.png",
  },
  {
    id: "sac-9",
    title: "Dalgalı Fade",
    style: "dalgali",
    styleLabel: "Dalgalı",
    src: "/media/models/saclar/sac-9.png",
  },
  {
    id: "sac-10",
    title: "Uzun Perde Kesim",
    style: "uzun",
    styleLabel: "Uzun",
    src: "/media/models/saclar/sac-10.png",
  },
  {
    id: "sac-11",
    title: "Orta Dalgalı Crop",
    style: "orta",
    styleLabel: "Orta",
    src: "/media/models/saclar/sac-11.png",
  },
  {
    id: "sac-12",
    title: "Geriye Taranmış Dalgalı",
    style: "dalgali",
    styleLabel: "Dalgalı",
    src: "/media/models/saclar/sac-12.png",
  },
  {
    id: "sac-13",
    title: "Ortadan Ayrık Orta",
    style: "orta",
    styleLabel: "Orta",
    src: "/media/models/saclar/sac-13.png",
  },
  {
    id: "sac-14",
    title: "Klasik Orta Boy",
    style: "orta",
    styleLabel: "Orta",
    src: "/media/models/saclar/sac-14.png",
  },
  {
    id: "sac-15",
    title: "Hacimli Kıvırcık",
    style: "kivircik",
    styleLabel: "Kıvırcık",
    src: "/media/models/saclar/sac-15.png",
  },
  {
    id: "sac-16",
    title: "Kıvırcık Skin Fade",
    style: "kivircik",
    styleLabel: "Kıvırcık",
    src: "/media/models/saclar/sac-16.png",
  },
];

const BEARD_MODELS: BeardModelItem[] = [
  {
    id: "sakal-1",
    title: "Dolgun Tam Sakal",
    style: "tam",
    styleLabel: "Tam & Uzun",
    src: "/media/models/sakallar/sakal-1.png",
  },
  {
    id: "sakal-2",
    title: "Uzun Sakal & Bıyık",
    style: "tam",
    styleLabel: "Tam & Uzun",
    src: "/media/models/sakallar/sakal-2.png",
  },
  {
    id: "sakal-3",
    title: "Kısa Kirli Sakal",
    style: "kirli",
    styleLabel: "Kirli Sakal",
    src: "/media/models/sakallar/sakal-3.png",
  },
  {
    id: "sakal-4",
    title: "Doğal Kirli Sakal",
    style: "kirli",
    styleLabel: "Kirli Sakal",
    src: "/media/models/sakallar/sakal-4.png",
  },
  {
    id: "sakal-5",
    title: "Kısa Kutulu Sakal",
    style: "kisa",
    styleLabel: "Kısa",
    src: "/media/models/sakallar/sakal-5.png",
  },
  {
    id: "sakal-6",
    title: "Net Hatlı Kısa Sakal",
    style: "kisa",
    styleLabel: "Kısa",
    src: "/media/models/sakallar/sakal-6.png",
  },
  {
    id: "sakal-7",
    title: "Top Sakal",
    style: "top",
    styleLabel: "Top & Özel",
    src: "/media/models/sakallar/sakal-7.png",
  },
  {
    id: "sakal-8",
    title: "Konturlu Özel Tasarım",
    style: "top",
    styleLabel: "Top & Özel",
    src: "/media/models/sakallar/sakal-8.png",
  },
];

export default function ModelsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-16">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Stil Kataloğu
        </p>
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
          Saç ve Sakal Modelleri
        </h1>
        <p className="text-base text-ink-secondary">
          Saç ve sakal modellerini kategorilere göre filtreleyin, incelemek için
          üzerine tıklayın.
        </p>
      </div>

      <ModelsShowcase hairModels={HAIR_MODELS} beardModels={BEARD_MODELS} />

      <Card className="bg-muted/60">
        <CardContent className="p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-ink">
              Size En Uygun Modeli Birlikte Seçelim
            </h2>
            <p className="text-sm text-ink-secondary">
              Online randevunuzu oluşturun, işlem öncesi saç ve sakal yapınıza
              göre en doğru kesimi planlayalım.
            </p>
          </div>
          <Link href="/randevu">
            <Button size="lg">
              <Calendar className="h-4 w-4" />
              Online Randevu Al
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
