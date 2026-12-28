import { DataTable } from "@/components/data-table";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { defineColumns } from "@/lib/define-columns";
import type { KelasKuliahDosenPengajar } from "@/lib/types/kelas_kuliah_dosen_pengajar";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";

export default function PresensiDosen({ content }: { content: KelasKuliahJadwal }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Presensi Dosen Pengajar</FieldLegend>
         <FieldGroup>
            <DataTable
               usePagination={false}
               showTotal={false}
               columns={columns}
               data={content?.kelas_kuliah?.kelas_kuliah_dosen_pengajar ?? []}
            />
         </FieldGroup>
      </FieldSet>
   );
}

const columns = defineColumns<KelasKuliahDosenPengajar>()([
   {
      header: "no",
      meta: { className: "text-center w-20" },
      cell: ({ row }) => row.index + 1,
   },
   {
      header: "nip",
      accessorKey: "nip_dosen_pengajar",
   },
   {
      header: "nama dosen",
      accessorKey: "nama_dosen_pengajar",
   },
   {
      header: "status",
   },
   {
      header: "keterangan",
   },
]);
