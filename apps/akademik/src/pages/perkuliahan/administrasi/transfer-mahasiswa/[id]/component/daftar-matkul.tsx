import { DataTable } from "@/components/data-table";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { defineColumns } from "@/lib/define-columns";
import type { MatakuliahKonversi } from "@/lib/types/matakuliah_konversi";

const columns = defineColumns<MatakuliahKonversi>()([
   {
      header: "no",
      meta: { className: "text-center" },
      cell: ({ row }) => {
         return row.index + 1;
      },
   },
   {
      header: "nilai asal",
      meta: { className: "text-center" },
      columns: [
         {
            header: "kode mk",
            accessorKey: "kode_mk_asal",
         },
         {
            header: "nama mk",
            accessorKey: "nama_mk_asal",
         },
         {
            header: "sks",
            meta: { className: "text-center w-30" },
            accessorKey: "sks_mk_asal",
         },
         {
            header: "nilai huruf",
            meta: { className: "text-center w-40" },
            accessorKey: "nilai_huruf_asal",
         },
      ],
   },
   {
      header: "nilai konversi",
      meta: { className: "text-center" },
      columns: [
         {
            header: "kode mk",
            accessorKey: "matakuliah_kurikulum.matakuliah.kode",
         },
         {
            header: "nama mk",
            accessorKey: "matakuliah_kurikulum.matakuliah.nama",
         },
         {
            header: "sks",
            meta: { className: "text-center" },
            accessorKey: "matakuliah_kurikulum.matakuliah.sks",
         },
         {
            header: "nilai konversi",
            meta: { className: "text-center" },
            accessorKey: "nilai_huruf",
         },
         {
            header: "transkrip",
            meta: { className: "text-center" },
            cell: ({ row }) => {
               const { original } = row;
               return <StatusIyaTidakBadge status={original.transkrip} />;
            },
         },
      ],
   },
]);

export default function DaftarMatkul({ matkulKonversi }: { matkulKonversi: MatakuliahKonversi[] }) {
   return <DataTable total={matkulKonversi.length} usePagination={false} columns={columns} data={matkulKonversi} className="mt-4" />;
}
