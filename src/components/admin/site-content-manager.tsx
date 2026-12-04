"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Film, Save, Upload } from "lucide-react";
import type { BusinessSettings } from "@/types/database";
import {
  updateReelUrlsAction,
  updateSiteContentAction,
} from "@/app/actions/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function SiteContentManager({
  settings,
  initialReelUrls = [],
}: {
  settings: BusinessSettings;
  initialReelUrls?: string[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [reelUrls, setReelUrls] = useState<string[]>(() =>
    Array.from({ length: 4 }, (_, i) => initialReelUrls[i] ?? "")
  );
  const [savingReels, setSavingReels] = useState(false);
  const [uploadingReelIdx, setUploadingReelIdx] = useState<number | null>(null);

  const [businessName, setBusinessName] = useState(settings.business_name);
  const [tagline, setTagline] = useState(settings.tagline);
  const [description, setDescription] = useState(settings.description);
  const [heroTitle, setHeroTitle] = useState(settings.hero_title);
  const [heroSubtitle, setHeroSubtitle] = useState(settings.hero_subtitle);
  const [aboutTitle, setAboutTitle] = useState(settings.about_title);
  const [aboutContent, setAboutContent] = useState(settings.about_content);
  const [footerText, setFooterText] = useState(settings.footer_text);
  const [saving, setSaving] = useState(false);

  const handleUploadReel = async (file: File | undefined, idx: number) => {
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: "Dosya çok büyük",
        description: "Maksimum 50 MB boyutunda video yükleyebilirsiniz.",
        type: "error",
      });
      return;
    }

    setUploadingReelIdx(idx);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("slot", String(idx + 1));

      const response = await fetch("/api/admin/upload-reel", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !result.url) {
        toast({
          title: "Yükleme hatası",
          description: result.error ?? "Video yüklenemedi.",
          type: "error",
        });
        return;
      }

      const next = [...reelUrls];
      next[idx] = result.url;
      setReelUrls(next);

      const saveRes = await updateReelUrlsAction(next);
      if (!saveRes.success) {
        toast({ title: "Hata", description: saveRes.message, type: "error" });
        return;
      }

      toast({
        title: "Video güncellendi",
        description: `${idx + 1}. video yüklendi ve kaydedildi.`,
        type: "success",
      });
      router.refresh();
    } catch (err) {
      toast({
        title: "Hata",
        description: err instanceof Error ? err.message : "Yükleme başarısız.",
        type: "error",
      });
    } finally {
      setUploadingReelIdx(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateSiteContentAction({
      business_name: businessName,
      tagline,
      description,
      hero_title: heroTitle,
      hero_subtitle: heroSubtitle,
      about_title: aboutTitle,
      about_content: aboutContent,
      footer_text: footerText,
    });
    setSaving(false);

    if (!res.success) {
      toast({ title: "Hata", description: res.message, type: "error" });
      return;
    }
    toast({ title: "Kaydedildi", description: res.message, type: "success" });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-2">
                <Film className="h-5 w-5 text-accent" />
                Ana Sayfa Reels Videoları
              </h2>
              <p className="text-xs text-ink-secondary mt-1">
                Ana sayfada sessiz ve döngüde oynayan 4 videoyu bilgisayarınızdan
                veya telefonunuzdan doğrudan video dosyası (.mp4, .mov, .webm)
                seçerek değiştirebilirsiniz.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((idx) => {
              const currentUrl = reelUrls[idx] ?? "";
              return (
                <div
                  key={idx}
                  className="rounded-lg border border-border-subtle bg-muted/30 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">
                      {idx + 1}. Video
                    </span>
                    <span className="text-xs text-ink-muted truncate max-w-[180px]">
                      {currentUrl ? currentUrl.split("/").pop() : `Varsayılan (reel-${idx + 1}.mp4)`}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-brand px-3 py-2 text-xs font-medium text-white cursor-pointer hover:opacity-90 transition-opacity">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingReelIdx === idx
                        ? "Video Yükleniyor..."
                        : "Cihazdan Video Seç & Yükle"}
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/*"
                        className="hidden"
                        disabled={uploadingReelIdx === idx}
                        onChange={(e) => {
                          handleUploadReel(e.target.files?.[0], idx);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {currentUrl && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={savingReels || uploadingReelIdx === idx}
                        onClick={async () => {
                          const next = [...reelUrls];
                          next[idx] = "";
                          setReelUrls(next);
                          setSavingReels(true);
                          const res = await updateReelUrlsAction(next);
                          setSavingReels(false);
                          if (res.success) {
                            toast({
                              title: "Sıfırlandı",
                              description: `${idx + 1}. video varsayılana döndürüldü.`,
                              type: "success",
                            });
                            router.refresh();
                          } else {
                            toast({
                              title: "Hata",
                              description: res.message,
                              type: "error",
                            });
                          }
                        }}
                      >
                        Varsayılana Dön
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Marka & Ana Sayfa (Hero)
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                İşletme Adı
              </label>
              <Input
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Slogan (Üst Rozet)
              </label>
              <Input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Ana Sayfa Başlığı (Hero Title)
            </label>
            <Input
              required
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Ana Sayfa Açıklaması (Hero Subtitle)
            </label>
            <Textarea
              rows={2}
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Hakkımızda & Footer
          </h2>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Kısa Tanıtım
            </label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Hakkımızda Başlığı
            </label>
            <Input
              value={aboutTitle}
              onChange={(e) => setAboutTitle(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Hakkımızda Metni
            </label>
            <Textarea
              rows={5}
              value={aboutContent}
              onChange={(e) => setAboutContent(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              Footer Açıklaması
            </label>
            <Input
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" size="lg" disabled={saving}>
        <Save className="h-4 w-4" />
        {saving ? "Kaydediliyor..." : "Site İçeriklerini Kaydet"}
      </Button>
      </form>
    </div>
  );
}
