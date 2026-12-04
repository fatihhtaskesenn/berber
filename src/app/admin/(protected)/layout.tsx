import React from "react";
import { requireAdmin } from "@/lib/auth/admin";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminMobileBottomNav } from "@/components/admin/admin-mobile-nav";
import { AdminAppointmentNotifier } from "@/components/admin/admin-appointment-notifier";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas">
      <AdminSidebar userEmail={session.user.email} />
      <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8 max-w-6xl w-full mx-auto">
        <AdminAppointmentNotifier />
        {children}
      </main>
      <AdminMobileBottomNav />
    </div>
  );
}
