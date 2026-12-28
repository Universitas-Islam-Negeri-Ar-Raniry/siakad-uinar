import { formatTanggalID } from "@/lib/utils";
import { toJam } from "../../periode-pendaftaran/utils";
import type { SeleksiRow } from "../utils";

type JadwalSeleksiRow = Pick<SeleksiRow, "tanggal_mulai" | "tanggal_selesai" | "jam_mulai" | "jam_selesai">;

/** Satu hari: "12 Jan 2027, 08:00–10:00". Lebih dari sehari: tanggal dan jam ditampilkan per ujung. */
export const formatJadwal = ({ tanggal_mulai, tanggal_selesai, jam_mulai, jam_selesai }: JadwalSeleksiRow) => {
   const mulai = String(tanggal_mulai ?? "").slice(0, 10);
   const selesai = String(tanggal_selesai ?? "").slice(0, 10);
   const jam = `${toJam(jam_mulai)}–${toJam(jam_selesai)}`;

   if (!mulai) return <span className="text-muted-foreground">-</span>;

   if (mulai === selesai) {
      return (
         <span className="tabular-nums">
            {formatTanggalID(tanggal_mulai, "dd MMM yyyy")}
            <span className="text-muted-foreground">, {jam}</span>
         </span>
      );
   }

   return (
      <div className="tabular-nums">
         <div>
            {formatTanggalID(tanggal_mulai, "dd MMM yyyy")} – {formatTanggalID(tanggal_selesai, "dd MMM yyyy")}
         </div>
         <div className="text-sm text-muted-foreground">{jam}</div>
      </div>
   );
};
