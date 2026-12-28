import { DataTable } from "@/components/data-table";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { defineColumns } from "@/lib/define-columns";
import type { MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";
import type { MatakuliahPrasyarat } from "@/lib/types/matakuliah_prasyarat";

const columns = defineColumns<MatakuliahPrasyarat>()([
   {
      header: "no",
      cell: ({ row }) => row.index + 1,
      meta: {
         className: "text-center w-20",
      },
   },
   {
      header: "kode",
      accessorKey: "matakuliah_kurikulum.matakuliah.kode",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "mata kuliah",
      accessorKey: "matakuliah_kurikulum.matakuliah.nama",
   },
   {
      header: "sks",
      accessorKey: "matakuliah_kurikulum.matakuliah.sks",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "sem",
      accessorKey: "matakuliah_kurikulum.semester",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "jenis",
      accessorKey: "jenis_syarat_matkul_prasyarat.nama",
   },
   {
      header: "nilai min.",
      accessorKey: "matakuliah_kurikulum.skala_nilai.grade",
      meta: {
         className: "text-center",
      },
   },
]);

export default function DaftarPrasyarat({ content }: { content: MatakuliahKurikulum }) {
   return (
      <FieldSet>
         <FieldLegend>Prasyarat Mata Kuliah</FieldLegend>
         <FieldGroup className="gap-3">
            <DataTable
               total={content?.parent_prasyarat?.matakuliah_prasyarat.length ?? 0}
               columns={columns}
               usePagination={false}
               data={content?.parent_prasyarat?.matakuliah_prasyarat ?? []}
            />
         </FieldGroup>
      </FieldSet>
   );
}
