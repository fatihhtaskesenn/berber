"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Plus, Trash2 } from "lucide-react";
import type {
  BusinessSettings,
  DayKey,
  SpecialClosedDate,
  WorkingHours,
} from "@/types/database";
import { DAY_LABELS_TR, DAY_ORDER } from "@/lib/utils/format";
import {
  addSpecialClosedDateAction,
  deleteSpecialClosedDateAction,
  updateBusinessSettingsAction,
} from "@/app/actions/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function SettingsManager({
  settings,
  closedDates,
}: {
  settings: BusinessSettings;
  closedDates: SpecialClosedDate[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [businessName, setBusinessName] = useState(settings.business_name);
  const [address, setAddress] = useState(settings.address);
  const [phone, setPhone] = useState(settings.phone);
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp);
  const [instagram, setInstagram] = useState(settings.instagram);
  const [tiktok, setTiktok] = useState(settings.tiktok ?? "");
  const [mapsUrl, setMapsUrl] = useState(settings.maps_url);
  const [workingHours, setWorkingHours] = useState<WorkingHours>(
    settings.working_hours
  );
  const [slotInterval, setSlotInterval] = useState(
    String(settings.slot_interval_minutes)
  );
  const [bufferMinutes, setBufferMinutes] = useState(
    String(settings.buffer_minutes)
  );
  const [allowSameDay, setAllowSameDay] = useState(settings.allow_same_day);
  const [maxAdvanceDays, setMaxAdvanceDays] = useState(
    String(settings.max_advance_days)
  );
  const [autoConfirm, setAutoConfirm] = useState(
    settings.auto_confirm_appointments
  );
  const [saving, setSaving] = useState(false);

  const [newClosedDate, setNewClosedDate] = useState("");
  const [newClosedReason, setNewClosedReason] = useState("");

  const updateDay = (
    day: DayKey,
    patch: Partial<{ is_open: boolean; open: string; close: string }>
  ) => {
    setWorkingHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], ...patch },
    }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateBusinessSettingsAction({
      business_name: businessName,
      address,
      phone,
      whatsapp,
      instagram,
      tiktok,
      maps_url: mapsUrl,
      working_hours: workingHours,
      slot_interval_minutes: Number(slotInterval),
      buffer_minutes: Number(bufferMinutes),
      allow_same_day: allowSameDay,
      max_advance_days: Number(maxAdvanceDays),
      auto_confirm_appointments: autoConfirm,
    });
    setSaving(false);

    if (!res.success) {
      toast({ title: "Hata", description: res.message, type: "error" });
      return;
    }
    toast({ title: "Kaydedildi", description: res.message, type: "success" });
    router.refresh();
  };

  const handleAddClosedDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClosedDate) return;
    const res = await addSpecialClosedDateAction({
      closed_date: newClosedDate,
      reason: newClosedReason,
    });
    if (!res.success) {
      toast({ title: "Hata", description: res.message, type: "error" });
      return;
    }
    setNewClosedDate("");
    setNewClosedReason("");
    toast({ title: "Eklendi", description: res.message, type: "success" });
    router.refresh();
  };

  const handleDeleteClosedDate = async (id: string) => {
    const res = await deleteSpecialClosedDateAction(id);
    if (!res.success) {
      toast({ title: "Hata", description: res.message, type: "error" });
      return;
    }
    toast({ title: "Kaldırıldı", description: res.message, type: "success" });
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSaveSettings} className="space-y-6">
        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-ink">
              İletişim & Konum Bilgileri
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
                  Telefon
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-sm font-medium text-ink">
                  Adres
                </label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  WhatsApp Numarası (905...)
                </label>
                <Input
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Instagram URL
                </label>
                <Input
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  TikTok URL
                </label>
                <Input
                  value={tiktok}
                  onChange={(e) => setTiktok(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-sm font-medium text-ink">
                  Google Maps URL
                </label>
                <Input
                  value={mapsUrl}
                  onChange={(e) => setMapsUrl(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Haftalık Çalışma Saatleri
            </h2>
            <div className="divide-y divide-border-subtle">
              {DAY_ORDER.map((dayKey) => {
                const day = workingHours[dayKey];
                return (
                  <div
                    key={dayKey}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <label className="flex items-center gap-2.5 min-w-[140px] text-sm font-medium text-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={day.is_open}
                        onChange={(e) =>
                          updateDay(dayKey, { is_open: e.target.checked })
                        }
                        className="h-4 w-4 rounded"
                      />
                      {DAY_LABELS_TR[dayKey]}
                    </label>

                    <div className="flex items-center gap-2">
                      <Input
                        type="time"
                        disabled={!day.is_open}
                        value={day.open}
                        onChange={(e) =>
                          updateDay(dayKey, { open: e.target.value })
                        }
                        className="w-32"
                      />
                      <span className="text-ink-muted">–</span>
                      <Input
                        type="time"
                        disabled={!day.is_open}
                        value={day.close}
                        onChange={(e) =>
                          updateDay(dayKey, { close: e.target.value })
                        }
                        className="w-32"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Randevu Kuralları
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Slot Aralığı (dk)
                </label>
                <select
                  value={slotInterval}
                  onChange={(e) => setSlotInterval(e.target.value)}
                  className="h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-ink"
                >
                  <option value="15">15 dk</option>
                  <option value="20">20 dk</option>
                  <option value="30">30 dk</option>
                  <option value="45">45 dk</option>
                  <option value="60">60 dk</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Buffer Süresi (dk)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={60}
                  value={bufferMinutes}
                  onChange={(e) => setBufferMinutes(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Maksimum İleri Gün
                </label>
                <Input
                  type="number"
                  min={1}
                  max={365}
                  value={maxAdvanceDays}
                  onChange={(e) => setMaxAdvanceDays(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowSameDay}
                  onChange={(e) => setAllowSameDay(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                Aynı gün randevu alınabilsin
              </label>

              <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoConfirm}
                  onChange={(e) => setAutoConfirm(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                Yeni randevuları otomatik onayla (işaretli değilse admin onayı bekler)
              </label>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Kaydediliyor..." : "Tüm Ayarları Kaydet"}
        </Button>
      </form>

      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Özel Kapalı Tarihler (Tatil / İzin)
          </h2>
          <form
            onSubmit={handleAddClosedDate}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Input
              type="date"
              required
              value={newClosedDate}
              onChange={(e) => setNewClosedDate(e.target.value)}
              className="sm:w-48"
            />
            <Input
              placeholder="Açıklama (ör. Resmi Tatil)"
              value={newClosedReason}
              onChange={(e) => setNewClosedReason(e.target.value)}
            />
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Ekle
            </Button>
          </form>

          {closedDates.length === 0 ? (
            <p className="text-sm text-ink-secondary">
              Eklenmiş özel kapalı tarih bulunmuyor.
            </p>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {closedDates.map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <span className="font-semibold text-ink">
                      {d.closed_date}
                    </span>
                    {d.reason && (
                      <span className="ml-2 text-ink-secondary">
                        — {d.reason}
                      </span>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDeleteClosedDate(d.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
