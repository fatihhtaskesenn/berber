import { getBusinessSettings } from "@/lib/data/public";
import { SiteContentManager } from "@/components/admin/site-content-manager";

export default async function AdminSiteContentPage() {
  const { settings } = await getBusinessSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-ink">
          Site İçerikleri
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Ana sayfa, hakkımızda ve marka görsellerini buradan güncelleyin.
        </p>
      </div>
      <SiteContentManager settings={settings} />
    </div>
  );
}
