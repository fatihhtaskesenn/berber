"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Scissors, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

export type HairStyleFilter =
  | "all"
  | "kisa"
  | "orta"
  | "dalgali"
  | "kivircik"
  | "uzun";

export type BeardStyleFilter = "all" | "kirli" | "kisa" | "tam" | "top";

export interface HairModelItem {
  id: string;
  title: string;
  style: Exclude<HairStyleFilter, "all">;
  styleLabel: string;
  src: string;
}

export interface BeardModelItem {
  id: string;
  title: string;
  style: Exclude<BeardStyleFilter, "all">;
  styleLabel: string;
  src: string;
}

const HAIR_FILTERS: Array<{ key: HairStyleFilter; label: string }> = [
  { key: "all", label: "Tümü" },
  { key: "kisa", label: "Kısa" },
  { key: "orta", label: "Orta" },
  { key: "dalgali", label: "Dalgalı" },
  { key: "kivircik", label: "Kıvırcık" },
  { key: "uzun", label: "Uzun" },
];

const BEARD_FILTERS: Array<{ key: BeardStyleFilter; label: string }> = [
  { key: "all", label: "Tümü" },
  { key: "kirli", label: "Kirli Sakal" },
  { key: "kisa", label: "Kısa" },
  { key: "tam", label: "Tam & Uzun" },
  { key: "top", label: "Top & Özel" },
];

export function ModelsShowcase({
  hairModels,
  beardModels,
}: {
  hairModels: HairModelItem[];
  beardModels: BeardModelItem[];
}) {
  const [hairFilter, setHairFilter] = useState<HairStyleFilter>("all");
  const [beardFilter, setBeardFilter] = useState<BeardStyleFilter>("all");
  const [activeModel, setActiveModel] = useState<{
    title: string;
    label: string;
    src: string;
    category: "Saç Modeli" | "Sakal Modeli";
  } | null>(null);

  const filteredHair =
    hairFilter === "all"
      ? hairModels
      : hairModels.filter((m) => m.style === hairFilter);

  const filteredBeard =
    beardFilter === "all"
      ? beardModels
      : beardModels.filter((m) => m.style === beardFilter);

  return (
    <div className="space-y-20">
      {/* Saç Modelleri */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-subtle pb-5">
          <div className="flex items-center gap-2.5">
            <Scissors className="h-5 w-5 text-accent" />
            <h2 className="font-display text-3xl font-bold text-ink">
              Saç Modelleri
            </h2>
          </div>

          <div
            role="group"
            aria-label="Saç modeli filtreleri"
            className="flex flex-wrap gap-2"
          >
            {HAIR_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setHairFilter(f.key)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium border transition-colors cursor-pointer",
                  hairFilter === f.key
                    ? "bg-brand text-white border-brand"
                    : "bg-surface text-ink-secondary border-border-subtle hover:border-border-strong hover:text-ink"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {filteredHair.map((model) => (
            <button
              key={model.id}
              type="button"
              onClick={() =>
                setActiveModel({
                  title: model.title,
                  label: model.styleLabel,
                  src: model.src,
                  category: "Saç Modeli",
                })
              }
              className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-none"
            >
              <div className="w-full max-w-[240px] aspect-[3/4] flex items-end justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={model.src}
                  alt={model.title}
                  className="h-full w-full object-contain drop-shadow-sm transition-transform duration-300 ease-out group-hover:scale-108 group-hover:drop-shadow-md"
                />
              </div>
              <span className="mt-3 text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                {model.title}
              </span>
              <span className="text-xs text-ink-muted">{model.styleLabel}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Sakal Modelleri */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-subtle pb-5">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-accent" />
            <h2 className="font-display text-3xl font-bold text-ink">
              Sakal Modelleri
            </h2>
          </div>

          <div
            role="group"
            aria-label="Sakal modeli filtreleri"
            className="flex flex-wrap gap-2"
          >
            {BEARD_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setBeardFilter(f.key)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium border transition-colors cursor-pointer",
                  beardFilter === f.key
                    ? "bg-brand text-white border-brand"
                    : "bg-surface text-ink-secondary border-border-subtle hover:border-border-strong hover:text-ink"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {filteredBeard.map((model) => (
            <button
              key={model.id}
              type="button"
              onClick={() =>
                setActiveModel({
                  title: model.title,
                  label: model.styleLabel,
                  src: model.src,
                  category: "Sakal Modeli",
                })
              }
              className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-none"
            >
              <div className="w-full max-w-[240px] aspect-[3/4] flex items-end justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={model.src}
                  alt={model.title}
                  className="h-full w-full object-contain drop-shadow-sm transition-transform duration-300 ease-out group-hover:scale-108 group-hover:drop-shadow-md"
                />
              </div>
              <span className="mt-3 text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                {model.title}
              </span>
              <span className="text-xs text-ink-muted">{model.styleLabel}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeModel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeModel.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setActiveModel(null)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border-subtle bg-canvas shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveModel(null)}
              aria-label="Kapat"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-ink shadow-xs hover:bg-surface cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-[3/4] w-full p-6 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeModel.src}
                alt={activeModel.title}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-border-subtle bg-surface p-5">
              <div>
                <Badge variant="accent" className="mb-1">
                  {activeModel.category} • {activeModel.label}
                </Badge>
                <h3 className="font-display text-2xl font-bold text-ink">
                  {activeModel.title}
                </h3>
              </div>
              <Link href="/randevu" onClick={() => setActiveModel(null)}>
                <Button size="md">
                  <Calendar className="h-4 w-4" />
                  Randevu Al
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
