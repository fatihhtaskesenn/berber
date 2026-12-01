"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send, CheckCircle2 } from "lucide-react";
import {
  contactMessageSchema,
  type ContactMessageFormValues,
} from "@/lib/validations/schemas";
import { submitContactMessage } from "@/app/actions/public";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function ContactForm() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactMessageFormValues>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: { name: "", contact: "", message: "" },
  });

  const onSubmit = async (values: ContactMessageFormValues) => {
    setServerError(null);
    const res = await submitContactMessage(values);
    if (!res.success) {
      setServerError(res.message);
      toast({ title: "Gönderilemedi", description: res.message, type: "error" });
      return;
    }
    setSubmitted(true);
    reset();
    toast({ title: "Mesajınız İletildi", description: res.message, type: "success" });
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-[#c4e6d2] bg-[#eaf6ef] p-6 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#1f6f4a]" />
        <h3 className="text-lg font-semibold text-ink">Mesajınız Alındı</h3>
        <p className="text-sm text-ink-secondary">
          En kısa sürede sizinle iletişime geçeceğiz.
        </p>
        <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
          Yeni Mesaj Gönder
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div
          role="alert"
          className="rounded-md border border-[#efc2c2] bg-[#fbeaea] p-3 text-sm text-[#a62b2b]"
        >
          {serverError}
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="contact-name" className="block text-sm font-medium text-ink">
          Adınız Soyadınız
        </label>
        <Input
          id="contact-name"
          placeholder="Örn. Ahmet Yılmaz"
          disabled={isSubmitting}
          {...register("name")}
        />
        {errors.name && (
          <p className="text-xs text-[#a62b2b]">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-info" className="block text-sm font-medium text-ink">
          Telefon veya E-posta
        </label>
        <Input
          id="contact-info"
          placeholder="0532 555 01 42 veya ornek@mail.com"
          disabled={isSubmitting}
          {...register("contact")}
        />
        {errors.contact && (
          <p className="text-xs text-[#a62b2b]">{errors.contact.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-message" className="block text-sm font-medium text-ink">
          Mesajınız
        </label>
        <Textarea
          id="contact-message"
          placeholder="Sorunuzu veya iletmek istediğiniz notu yazın..."
          rows={4}
          disabled={isSubmitting}
          {...register("message")}
        />
        {errors.message && (
          <p className="text-xs text-[#a62b2b]">{errors.message.message}</p>
        )}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        <Send className="h-4 w-4" />
        {isSubmitting ? "Gönderiliyor..." : "Mesajı Gönder"}
      </Button>
    </form>
  );
}
