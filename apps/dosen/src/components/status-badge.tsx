import { AlertCircle, BookOpen, Check, FilePenLine, ListChecks, Monitor, RefreshCw, Users, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type StatusBadgeProps = {
   status: string | boolean | null | undefined;
};

export function StatusBadge({ status }: StatusBadgeProps) {
   switch (status) {
      case "IYA":
      case true:
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Check className="text-emerald-600" />
               Ya
            </Badge>
         );

      case "AKTIF":
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Check className="text-emerald-600" />
               Aktif
            </Badge>
         );

      case "TIDAK_AKTIF":
         return (
            <Badge variant="secondary" className="text-muted-foreground">
               <X className="text-red-500" />
               Tidak Aktif
            </Badge>
         );

      case "TIDAK":
      case false:
         return (
            <Badge variant="secondary" className="text-muted-foreground">
               <X className="text-red-500" />
               Tidak
            </Badge>
         );

      case "LULUS":
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Check className="text-emerald-600" />
               Lulus
            </Badge>
         );

      case "TIDAK_LULUS":
         return (
            <Badge variant="secondary" className="text-muted-foreground">
               <X className="text-red-500" />
               Tidak Lulus
            </Badge>
         );

      case "WAJIB":
         return (
            <Badge variant="default" className="border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100">
               <BookOpen className="text-blue-600" />
               Wajib
            </Badge>
         );

      case "PILIHAN":
         return (
            <Badge variant="secondary" className="border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-100">
               <ListChecks className="text-amber-600" />
               Pilihan
            </Badge>
         );

      case "DARING":
         return (
            <Badge variant="default" className="border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100">
               <Monitor className="text-blue-600" />
               Daring
            </Badge>
         );

      case "LURING":
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Users className="text-emerald-600" />
               Luring
            </Badge>
         );

      case "OBE":
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Check className="text-emerald-600" />
               OBE
            </Badge>
         );

      case "NON_OBE":
         return (
            <Badge variant="secondary" className="text-muted-foreground">
               <X className="text-red-500" />
               NON OBE
            </Badge>
         );

      case "SUDAH":
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Check className="text-emerald-600" />
               Sudah
            </Badge>
         );

      case "BELUM":
         return (
            <Badge variant="secondary" className="text-muted-foreground">
               <X className="text-red-500" />
               Belum
            </Badge>
         );

      case "REVISI":
         return (
            <Badge variant="default" className="border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-100">
               <RefreshCw className="text-amber-600" />
               Revisi
            </Badge>
         );

      case "DITOLAK":
         return (
            <Badge variant="default" className="border-red-200 bg-red-100 text-red-700 hover:bg-red-100">
               <X className="text-red-600" />
               Ditolak
            </Badge>
         );

      case "PUBLISH":
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Check className="text-emerald-600" />
               Publish
            </Badge>
         );

      case "DRAFT":
         return (
            <Badge variant="secondary" className="text-muted-foreground">
               <FilePenLine className="text-amber-500" />
               Draft
            </Badge>
         );

      case "TERJADWAL":
         return (
            <Badge variant="secondary" className="border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100">
               <BookOpen className="text-blue-600" />
               Terjadwal
            </Badge>
         );

      case "DIMULAI":
         return (
            <Badge variant="default" className="border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-100">
               <RefreshCw className="text-amber-600" />
               Dimulai
            </Badge>
         );

      case "SELESAI":
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Check className="text-emerald-600" />
               Selesai
            </Badge>
         );

      case "DIGANTI":
         return (
            <Badge variant="destructive">
               <X className="text-red-600" />
               Diganti
            </Badge>
         );

      case "BELUM_DIVALIDASI":
         return (
            <Badge variant="secondary" className="border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-100">
               <AlertCircle className="text-amber-600" />
               Belum Divalidasi
            </Badge>
         );

      case "VALID":
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Check className="text-emerald-600" />
               Valid
            </Badge>
         );

      case "TIDAK_VALID":
         return (
            <Badge variant="default" className="border-red-200 bg-red-100 text-red-700 hover:bg-red-100">
               <X className="text-red-600" />
               Tidak Valid
            </Badge>
         );

      default:
         return (
            <Badge variant="secondary" className="text-muted-foreground">
               -
            </Badge>
         );
   }
}
