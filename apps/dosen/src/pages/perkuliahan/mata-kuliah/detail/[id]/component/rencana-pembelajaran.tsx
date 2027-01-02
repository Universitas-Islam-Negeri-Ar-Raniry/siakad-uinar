import { DataTable } from "@/components/data-table";
import { RichText } from "@/components/rich-text";
import type { ColumnDef } from "@tanstack/react-table";
import type { RencanaPembelajaran as Rencana, TabProps } from "../types";
import { Kosong } from "@/components/kosong";
import { RincianSesi } from "./rincian-sesi";
import { Ringkasan } from "./ringkasan";

const columns: ColumnDef<Rencana>[] = [
   { accessorKey: "sesi", header: "sesi", meta: { className: "w-12 text-center" } },
   {
      accessorKey: "cpmk",
      // Sub-CPMK belum disimpan di SIAKAD, jadi yang tampil hanya kode CPMK.
      header: "cpmk & sub-cpmk",
      cell: ({ row }) => (row.original.cpmk.length > 0 ? row.original.cpmk.map(({ id, kode }) => <div key={id}>{kode}</div>) : "-"),
      meta: { className: "w-24 text-center" },
   },
   {
      accessorKey: "materi",
      header: "materi perkuliahan",
      cell: ({ row }) => <RichText html={row.original.materi} />,
      meta: { className: "min-w-40", bodyRowClassName: "align-top" },
   },
   {
      accessorKey: "indikator_penilaian",
      header: "indikator penilaian",
      cell: ({ row }) => <RichText html={row.original.indikator_penilaian} />,
      meta: { className: "min-w-40", bodyRowClassName: "align-top" },
   },
   {
      id: "metode",
      header: "metode pembelajaran",
      cell: ({ row }) => (
         <div className="space-y-2">
            <div>
               <div className="font-semibold">Luring</div>
               <RichText html={row.original.metode_pembelajaran_luring} />
            </div>
            <div>
               <div className="font-semibold">Daring</div>
               <RichText html={row.original.metode_pembelajaran_daring} />
            </div>
         </div>
      ),
      meta: { className: "min-w-44", bodyRowClassName: "align-top" },
   },
   { id: "aksi", header: "aksi", cell: ({ row }) => <RincianSesi sesi={row.original} />, meta: { className: "w-14 text-center" } },
];

export function RencanaPembelajaran({ matakuliah }: TabProps) {
   const { rencana_pembelajaran, periode } = matakuliah;

   return (
      <div className="space-y-4">
         <Ringkasan matakuliah={matakuliah} />
         {rencana_pembelajaran.length === 0 ? (
            <Kosong
               title="Belum ada rencana pembelajaran"
               description={`Rencana pembelajaran mata kuliah ini belum diisi untuk periode ${periode}.`}
            />
         ) : (
            <DataTable columns={columns} data={rencana_pembelajaran} usePagination={false} showTotal={false} />
         )}
      </div>
   );
}
