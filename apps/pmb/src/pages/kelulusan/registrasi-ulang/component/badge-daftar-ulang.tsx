import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatTanggalID } from "@/lib/utils";
import { LABEL_FASE, labelStatusBaris, type FaseDaftarUlang, type RegistrasiUlangRow, type StatusDaftarUlang } from "../utils";

const varianStatus: Record<StatusDaftarUlang, "default" | "secondary" | "outline"> = {
   LUNAS: "default",
   MENUNGGU_PEMBAYARAN: "secondary",
   BELUM: "outline",
};

const varianFase: Record<FaseDaftarUlang, "default" | "outline"> = { DIBUKA: "default", BELUM_DIBUKA: "outline", BERAKHIR: "outline" };

const kelasMerah = "border-destructive/50 text-destructive";

export function BadgeStatus({ row }: Readonly<{ row: Pick<RegistrasiUlangRow, "status" | "nim_dibatalkan"> }>) {
   return row.nim_dibatalkan ? (
      <Badge variant="outline" className={kelasMerah}>
         {labelStatusBaris(row)}
      </Badge>
   ) : (
      <Badge variant={varianStatus[row.status]}>{labelStatusBaris(row)}</Badge>
   );
}

export function BadgeNonaktif() {
   return (
      <Badge variant="outline" className={kelasMerah}>
         Nonaktif
      </Badge>
   );
}

/** Fase daftar ulang periode; tooltip menampilkan rentang tanggalnya. */
export function BadgeFase({ row }: Readonly<{ row: Pick<RegistrasiUlangRow, "fase" | "periode_pendaftaran"> }>) {
   const p = row.periode_pendaftaran;
   return (
      <Tooltip>
         <TooltipTrigger asChild>
            <Badge variant={varianFase[row.fase]} tabIndex={0}>
               {LABEL_FASE[row.fase]}
            </Badge>
         </TooltipTrigger>
         <TooltipContent>
            Daftar ulang {formatTanggalID(p.tanggal_awal_daftar_ulang, "dd MMM yyyy")} – {formatTanggalID(p.tanggal_akhir_daftar_ulang, "dd MMM yyyy")}
         </TooltipContent>
      </Tooltip>
   );
}
