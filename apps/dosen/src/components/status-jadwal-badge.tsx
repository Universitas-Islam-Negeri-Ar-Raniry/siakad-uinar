import type { StatusJadwal } from "@/lib/jadwal";
import { Badge } from "./ui/badge";

const BADGE = {
   TERJADWAL: { label: "Terjadwal", variant: "secondary" },
   DIMULAI: { label: "Dimulai", variant: "default" },
   SELESAI: { label: "Selesai", variant: "outline" },
   DIGANTI: { label: "Diganti", variant: "destructive" },
} as const;

export function StatusJadwalBadge({ status }: { status: StatusJadwal | null }) {
   return status && <Badge variant={BADGE[status].variant}>{BADGE[status].label}</Badge>;
}
