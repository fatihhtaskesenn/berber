import { createClient } from "@/lib/supabase/server";
import { GalleryManager } from "@/components/admin/gallery-manager";
import type { GalleryImage } from "@/types/database";

export default async function AdminGalleryPage() {
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("gallery_images")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false })
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-ink">
          Galeri Yönetimi
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Çalışma fotoğraflarınızı yükleyin, sıralayın veya görünürlüğünü
          değiştirin.
        </p>
      </div>
      <GalleryManager initialImages={(data ?? []) as GalleryImage[]} />
    </div>
  );
}
