import type { ColumnDef } from "@tanstack/react-table";
import { Clock, UserCheck, UserRoundCog } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { formatJam } from "@/lib/jadwal";
import type { Dosen, Kelas } from "../types";
import { Ringkasan } from "./ringkasan";

function Status({ status }: Pick<Dosen, "status">) {
   const Ikon = status === "PENGGANTI" ? UserRoundCog : UserCheck;

   return (
      <span className="flex items-center gap-1.5">
         <Ikon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
         {status === "PENGGANTI" ? "Dosen Pengganti" : "Dosen Utama"}
      </span>
   );
}

function Jadwal({ jadwal }: Pick<Dosen, "jadwal">) {
   if (!jadwal) return "-";

   return (
      <span className="flex items-center gap-1.5">
         <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
         {jadwal.nama_hari}, {formatJam(jadwal.jam_mulai, jadwal.jam_selesai)}
      </span>
   );
}

const kolom = (sks: number): ColumnDef<Dosen>[] => [
   { id: "no", header: "no.", cell: ({ row }) => row.index + 1, meta: { className: "w-12 text-center" } },
   {
      id: "dosen",
      header: "dosen pengajar",
      cell: ({ row: { original } }) => [original.nip_dosen_pengajar, original.nama_dosen_pengajar].filter(Boolean).join(" - ") || "-",
      meta: { className: "min-w-48" },
   },
   // SKS per dosen tidak disimpan, jadi yang tampil SKS mata kuliahnya.
   { id: "sks", header: "sks", cell: () => sks, meta: { className: "text-center" } },
   { id: "status", header: "status", cell: ({ row }) => <Status status={row.original.status} />, meta: { className: "min-w-40" } },
   { id: "jadwal", header: "jadwal", cell: ({ row }) => <Jadwal jadwal={row.original.jadwal} />, meta: { className: "min-w-48" } },
   { id: "sesi", header: "sesi", cell: ({ row }) => row.original.sesi ?? "-", meta: { className: "min-w-24 text-center" } },
];

export function DosenPengajar({ kelas }: { kelas: Kelas }) {
   return (
      <div className="space-y-4">
         <Ringkasan kelas={kelas} />
         <DataTable
            columns={kolom(kelas.matakuliah.sks)}
            data={kelas.dosen}
            showTotal={false}
            className="[&_th]:border-b-2 [&_th]:bg-muted [&_th]:text-foreground"
         />
      </div>
   );
}
