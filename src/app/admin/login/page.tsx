"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, ArrowLeft } from "lucide-react";
import { z } from "zod";
import { loginSchema } from "@/lib/validations/schemas";
import { loginAdminAction } from "@/app/actions/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type LoginValues = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const prefill = !isSupabaseConfigured();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: prefill ? "admin@ardaresmi.com" : "",
      password: prefill ? "123456" : "",
    },
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    const res = await loginAdminAction(values);
    if (!res.success) {
      setServerError(res.message);
      return;
    }
    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/ardaresmipng.png"
            alt="Logo"
            className="mx-auto h-14 w-auto object-contain"
          />
          <h1 className="font-display text-3xl font-bold text-ink">
            Yönetim Paneli
          </h1>
          <p className="text-sm text-ink-secondary">
            Devam etmek için yönetici hesabınızla oturum açın.
          </p>
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8">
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
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-medium text-ink"
                >
                  E-posta
                </label>
                <Input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@berber.com"
                  disabled={isSubmitting}
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-[#a62b2b]">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-ink"
                >
                  Parola
                </label>
                <Input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  disabled={isSubmitting}
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-xs text-[#a62b2b]">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                <Lock className="h-4 w-4" />
                {isSubmitting ? "Giriş yapılıyor..." : "Giriş Yap"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-ink-secondary hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Müşteri sitesine dön
          </Link>
        </div>
      </div>
    </div>
  );
}
