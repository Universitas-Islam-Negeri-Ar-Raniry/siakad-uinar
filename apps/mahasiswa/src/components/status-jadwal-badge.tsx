import { Badge } from "@/components/ui/badge";

export function StatusJadwalBadge({ status }: { status?: "TERJADWAL" | "DIMULAI" | "SELESAI" | "DIGANTI" }) {
   switch (status) {
      case "TERJADWAL":
         return <Badge variant="secondary">Terjadwal</Badge>;

      case "DIMULAI":
         return <Badge>Dimulai</Badge>;

      case "SELESAI":
         return <Badge variant="outline">Selesai</Badge>;

      case "DIGANTI":
         return <Badge variant="destructive">Diganti</Badge>;

      default:
         return null;
   }
}
