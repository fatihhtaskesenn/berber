"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MailOpen, Mail, Trash2 } from "lucide-react";
import type { ContactMessage } from "@/types/database";
import {
  deleteContactMessageAction,
  toggleMessageReadAction,
} from "@/app/actions/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";

export function MessagesManager({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [messages, setMessages] = useState(initialMessages);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const toggleRead = async (msg: ContactMessage) => {
    setBusyId(msg.id);
    const res = await toggleMessageReadAction({
      id: msg.id,
      is_read: !msg.is_read,
    });
    setBusyId(null);
    if (!res.success) {
      toast({ title: "Hata", description: res.message, type: "error" });
      return;
    }
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, is_read: !m.is_read } : m))
    );
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    const res = await deleteContactMessageAction(deleteTarget.id);
    setBusyId(null);
    if (!res.success) {
      toast({ title: "Hata", description: res.message, type: "error" });
      return;
    }
    setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast({ title: "Silindi", description: res.message, type: "success" });
    router.refresh();
  };

  if (messages.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-ink-secondary">
          Henüz iletişim formundan gelen mesaj bulunmuyor.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((msg) => (
        <Card
          key={msg.id}
          className={!msg.is_read ? "border-accent/60 bg-accent-soft/20" : ""}
        >
          <CardContent className="p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-base text-ink">
                  {msg.name}
                </span>
                <Badge variant={msg.is_read ? "default" : "accent"}>
                  {msg.is_read ? "Okundu" : "Yeni"}
                </Badge>
              </div>
              <span className="text-xs text-ink-muted">
                {new Date(msg.created_at).toLocaleString("tr-TR")}
              </span>
            </div>

            <p className="text-xs font-medium text-ink-secondary">
              İletişim: {msg.contact}
            </p>
            <p className="text-sm text-ink whitespace-pre-line">{msg.message}</p>

            <div className="flex items-center gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                disabled={busyId === msg.id}
                onClick={() => toggleRead(msg)}
              >
                {msg.is_read ? (
                  <>
                    <Mail className="h-3.5 w-3.5" />
                    Okunmadı İşaretle
                  </>
                ) : (
                  <>
                    <MailOpen className="h-3.5 w-3.5" />
                    Okundu İşaretle
                  </>
                )}
              </Button>
              <Button
                size="sm"
                variant="danger"
                disabled={busyId === msg.id}
                onClick={() => setDeleteTarget(msg)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Sil
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Mesajı Sil"
        description="Bu mesajı kalıcı olarak silmek istediğinize emin misiniz?"
        confirmLabel="Sil"
        loading={Boolean(busyId)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
