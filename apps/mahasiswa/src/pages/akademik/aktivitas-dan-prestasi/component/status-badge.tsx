import { Badge } from "@/components/ui/badge";
import type { StatusValidAktivitas } from "@/lib/types/status_valid_aktivitas";

/** Badge status validasi aktivitas; dipakai di daftar dan detail. */
export function StatusBadge({ valid }: Readonly<{ valid?: StatusValidAktivitas }>) {
   switch (valid) {
      case "VALID":
         return <Badge className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">valid</Badge>;
      case "TIDAK_VALID":
         return <Badge variant="destructive">tidak valid</Badge>;
      case "BELUM_DIVALIDASI":
         return <Badge variant="outline">belum divalidasi</Badge>;
      default:
         return null;
   }
}
