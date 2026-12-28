import { DataTable } from "@/components/data-table";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { defineColumns } from "@/lib/define-columns";
import type { KonsentrasiMatakuliah } from "@/lib/types/konsentrasi_matakuliah";
import type { MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";

const columns = defineColumns<KonsentrasiMatakuliah>()([
   {
      header: "no",
      cell: ({ row }) => row.index + 1,
      meta: {
         className: "text-center w-20",
      },
   },
   {
      header: "konsentrasi",
      accessorKey: "konsentrasi_program_studi.nama",
   },
]);

export default function DaftarKonsentrasi({ content }: { content: MatakuliahKurikulum }) {
   return (
      <FieldSet>
         <FieldLegend>Konsentrasi Mata Kuliah</FieldLegend>
         <FieldGroup>
            <DataTable
               usePagination={false}
               total={content?.konsentrasi_matakuliah?.length ?? 0}
               columns={columns}
               data={content?.konsentrasi_matakuliah ?? []}
            />
         </FieldGroup>
      </FieldSet>
   );
}
