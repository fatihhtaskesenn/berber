"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Trash2, Eye, EyeOff } from "lucide-react";
import type { GalleryCategory, GalleryImage } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { getStoragePublicUrl } from "@/lib/supabase/config";
import {
  addGalleryImageAction,
  deleteGalleryImageAction,
  updateGalleryImageAction,
} from "@/app/actions/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function GalleryManager({
  initialImages,
}: {
  initialImages: GalleryImage[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState<GalleryCategory>("sac");
  const [sortOrder, setSortOrder] = useState("0");
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryImage | null>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast({ title: "Dosya seçin", description: "Lütfen bir görsel seçin.", type: "error" });
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast({
        title: "Geçersiz dosya türü",
        description: "Yalnızca JPG, PNG, WebP veya AVIF yükleyebilirsiniz.",
        type: "error",
      });
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      toast({
        title: "Dosya çok büyük",
        description: "Maksimum dosya boyutu 5 MB olmalıdır.",
        type: "error",
      });
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("berber-media")
        .upload(path, file, { contentType: file.type, upsert: false });

      if (uploadError) {
        toast({
          title: "Yükleme hatası",
          description: uploadError.message,
          type: "error",
        });
        setUploading(false);
        return;
      }

      const res = await addGalleryImageAction({
        storage_path: path,
        alt_text: altText || "Berber galeri fotoğrafı",
        caption,
        category,
        sort_order: Number(sortOrder) || 0,
        is_visible: true,
      });

      if (!res.success) {
        toast({ title: "Kayıt hatası", description: res.message, type: "error" });
      } else {
        toast({ title: "Yüklendi", description: res.message, type: "success" });
        setFile(null);
        setAltText("");
        setCaption("");
        setSortOrder("0");
        router.refresh();
      }
    } catch (err) {
      toast({
        title: "Hata",
        description: err instanceof Error ? err.message : "Yükleme başarısız.",
        type: "error",
      });
    } finally {
      setUploading(false);
    }
  };

  const toggleVisibility = async (img: GalleryImage) => {
    const res = await updateGalleryImageAction({
      id: img.id,
      is_visible: !img.is_visible,
      sort_order: img.sort_order,
      alt_text: img.alt_text,
      caption: img.caption,
    });
    if (!res.success) {
      toast({ title: "Hata", description: res.message, type: "error" });
      return;
    }
    toast({ title: "Güncellendi", description: res.message, type: "success" });
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setUploading(true);
    const res = await deleteGalleryImageAction({
      id: deleteTarget.id,
      storage_path: deleteTarget.storage_path,
    });
    setUploading(false);
    setDeleteTarget(null);

    if (!res.success) {
      toast({ title: "Hata", description: res.message, type: "error" });
      return;
    }
    toast({ title: "Silindi", description: res.message, type: "success" });
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="p-6">
          <h2 className="font-display text-2xl font-semibold text-ink mb-4">
            Yeni Fotoğraf Yükle
          </h2>
          <form onSubmit={handleUpload} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-sm font-medium text-ink">
                Görsel Dosyası (Max 5MB, JPG/PNG/WebP)
              </label>
              <Input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Alt Metin (SEO & Erişilebilirlik)
              </label>
              <Input
                required
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Örn. Fade saç kesimi çalışması"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-ink"
              >
                <option value="sac">Saç Kesimi</option>
                <option value="sakal">Sakal</option>
                <option value="oncesi_sonrasi">Öncesi / Sonrası</option>
                <option value="mekan">İşletme Ortamı</option>
                <option value="detay">Detay</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Açıklama (Opsiyonel)
              </label>
              <Input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Fotoğraf altı kısa açıklama"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-ink">
                Sıra Numarası
              </label>
              <Input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={uploading}>
                <Upload className="h-4 w-4" />
                {uploading ? "Yükleniyor..." : "Fotoğrafı Yükle"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {initialImages.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-ink-secondary">
            Henüz galeri fotoğrafı yüklenmemiş.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {initialImages.map((img) => {
            const url = getStoragePublicUrl(img.storage_path);
            return (
              <Card key={img.id} className="overflow-hidden">
                <div className="aspect-square bg-muted">
                  {url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={url}
                      alt={img.alt_text}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <p className="font-medium text-sm text-ink truncate">
                      {img.alt_text}
                    </p>
                    {img.caption && (
                      <p className="text-xs text-ink-secondary truncate">
                        {img.caption}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleVisibility(img)}
                    >
                      {img.is_visible ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Görünür
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Gizli
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteTarget(img)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Fotoğrafı Sil"
        description="Bu fotoğrafı galeriden ve depolamadan kalıcı olarak silmek istiyor musunuz?"
        confirmLabel="Sil"
        loading={uploading}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
