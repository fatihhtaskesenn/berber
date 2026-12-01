"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Upload } from "lucide-react";
import type { BusinessSettings } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { getStoragePublicUrl } from "@/lib/supabase/config";
import { updateSiteContentAction } from "@/app/actions/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function SiteContentManager({
  settings,
}: {
  settings: BusinessSettings;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [businessName, setBusinessName] = useState(settings.business_name);
  const [tagline, setTagline] = useState(settings.tagline);
  const [description, setDescription] = useState(settings.description);
  const [heroTitle, setHeroTitle] = useState(settings.hero_title);
  const [heroSubtitle, setHeroSubtitle] = useState(settings.hero_subtitle);
  const [aboutTitle, setAboutTitle] = useState(settings.about_title);
  const [aboutContent, setAboutContent] = useState(settings.about_content);
  const [footerText, setFooterText] = useState(settings.footer_text);
  const [heroImagePath, setHeroImagePath] = useState<string | null>(
    settings.hero_image_path
  );
  const [logoPath, setLogoPath] = useState<string | null>(settings.logo_path);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<"hero" | "logo" | null>(
    null
  );

  const handleUploadAsset = async (
    file: File | undefined,
    target: "hero" | "logo"
  ) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Dosya çok büyük",
        description: "Maksimum 5 MB boyutunda görsel yükleyebilirsiniz.",
        type: "error",
      });
      return;
    }

    setUploadingField(target);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `site/${target}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("berber-media")
        .upload(path, file, { contentType: file.type, upsert: true });

      if (error) {
        toast({ title: "Yükleme hatası", description: error.message, type: "error" });
      } else {
        if (target === "hero") setHeroImagePath(path);
        else setLogoPath(path);
        toast({
          title: "Görsel yüklendi",
          description: "Değişikliği kalıcı yapmak için Kaydet butonuna basın.",
          type: "info",
        });
      }
    } catch (err) {
      toast({
        title: "Hata",
        description: err instanceof Error ? err.message : "Yükleme başarısız.",
        type: "error",
      });
    } finally {
      setUploadingField(null);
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
      hero_image_path: heroImagePath,
      logo_path: logoPath,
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

          <div className="grid gap-4 sm:grid-cols-2 pt-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-ink">
                Logo Görseli
              </label>
              {getStoragePublicUrl(logoPath) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getStoragePublicUrl(logoPath)!}
                  alt="Logo"
                  className="h-14 w-14 rounded-md object-cover border border-border-subtle"
                />
              )}
              <label className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-ink cursor-pointer hover:bg-muted">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === "logo" ? "Yükleniyor..." : "Logo Yükle"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    handleUploadAsset(e.target.files?.[0], "logo")
                  }
                />
              </label>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-ink">
                Hero Görseli
              </label>
              {getStoragePublicUrl(heroImagePath) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getStoragePublicUrl(heroImagePath)!}
                  alt="Hero"
                  className="h-20 w-32 rounded-md object-cover border border-border-subtle"
                />
              )}
              <label className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-ink cursor-pointer hover:bg-muted">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === "hero"
                  ? "Yükleniyor..."
                  : "Hero Görseli Yükle"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    handleUploadAsset(e.target.files?.[0], "hero")
                  }
                />
              </label>
            </div>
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
  );
}
