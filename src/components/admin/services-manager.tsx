"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Clock } from "lucide-react";
import type { Service } from "@/types/database";
import { deleteServiceAction, upsertServiceAction } from "@/app/actions/admin";
import { formatDuration, formatPrice } from "@/lib/utils/format";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";

interface FormState {
  id?: string;
  name: string;
  description: string;
  price: string;
  duration_minutes: string;
  sort_order: string;
  is_active: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  description: "",
  price: "400",
  duration_minutes: "30",
  sort_order: "0",
  is_active: true,
};

export function ServicesManager({
  initialServices,
}: {
  initialServices: Service[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editing, setEditing] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  const handleEdit = (s: Service) => {
    setForm({
      id: s.id,
      name: s.name,
      description: s.description,
      price: String(s.price),
      duration_minutes: String(s.duration_minutes),
      sort_order: String(s.sort_order),
      is_active: s.is_active,
    });
    setEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await upsertServiceAction({
      id: form.id,
      name: form.name,
      description: form.description,
      price: Number(form.price),
      duration_minutes: Number(form.duration_minutes),
      sort_order: Number(form.sort_order),
      is_active: form.is_active,
    });
    setSaving(false);

    if (!res.success) {
      toast({ title: "Hata", description: res.message, type: "error" });
      return;
    }

    toast({ title: "Başarılı", description: res.message, type: "success" });
    setForm(EMPTY_FORM);
    setEditing(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await deleteServiceAction(deleteTarget.id);
    setSaving(false);
    setDeleteTarget(null);

    if (!res.success) {
      toast({ title: "Silinemedi", description: res.message, type: "error" });
      return;
    }
    toast({ title: "Silindi", description: res.message, type: "success" });
    router.refresh();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-ink">
              {editing ? "Hizmeti Düzenle" : "Yeni Hizmet Ekle"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Hizmet Adı
                </label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Örn. Saç & Sakal Kesimi"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Açıklama
                </label>
                <Textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Hizmet detayları..."
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Fiyat (TL)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Süre (dk)
                  </label>
                  <Input
                    type="number"
                    min={5}
                    max={480}
                    required
                    value={form.duration_minutes}
                    onChange={(e) =>
                      setForm({ ...form, duration_minutes: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Sıra
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: e.target.value })
                    }
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({ ...form, is_active: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-border-strong"
                />
                Müşteri sitesinde aktif olarak göster
              </label>

              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={saving} className="flex-1">
                  <Plus className="h-4 w-4" />
                  {saving
                    ? "Kaydediliyor..."
                    : editing
                      ? "Değişiklikleri Kaydet"
                      : "Hizmet Ekle"}
                </Button>
                {editing && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setForm(EMPTY_FORM);
                      setEditing(false);
                    }}
                  >
                    İptal
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3 lg:col-span-7">
        {initialServices.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-ink-secondary">
              Henüz hizmet eklenmemiş.
            </CardContent>
          </Card>
        ) : (
          initialServices.map((s) => (
            <Card key={s.id}>
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-base text-ink">
                      {s.name}
                    </span>
                    <Badge variant={s.is_active ? "success" : "default"}>
                      {s.is_active ? "Aktif" : "Pasif"}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-secondary">{s.description}</p>
                  <div className="flex items-center gap-4 pt-1 text-xs font-medium text-ink">
                    <span>{formatPrice(s.price)}</span>
                    <span className="inline-flex items-center gap-1 text-ink-muted">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDuration(s.duration_minutes)}
                    </span>
                    <span className="text-ink-muted">Sıra: {s.sort_order}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(s)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Düzenle
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setDeleteTarget(s)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hizmeti Sil"
        description={
          deleteTarget
            ? `"${deleteTarget.name}" hizmetini silmek istediğinize emin misiniz?`
            : ""
        }
        confirmLabel="Sil"
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
