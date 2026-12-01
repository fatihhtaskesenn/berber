import { Badge } from "@/components/ui/badge";
import type { AppointmentStatus } from "@/types/database";

const STATUS_MAP: Record<
  AppointmentStatus,
  { label: string; variant: "warning" | "info" | "success" | "danger" | "default" }
> = {
  pending: { label: "Bekliyor", variant: "warning" },
  confirmed: { label: "Onaylandı", variant: "info" },
  completed: { label: "Tamamlandı", variant: "success" },
  cancelled: { label: "İptal", variant: "danger" },
  no_show: { label: "Gelmedi", variant: "default" },
};

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const cfg = STATUS_MAP[status] ?? { label: status, variant: "default" as const };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
