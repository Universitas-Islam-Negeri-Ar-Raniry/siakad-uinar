import { DataTable } from "@/components/data-table";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { defineColumns } from "@/lib/define-columns";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import type { KrsDetail } from "@/lib/types/krs_detail";
import type { PresensiMahasiswa } from "@/lib/types/presensi_mahasiswa";

export default function PresensiMahasiswa({ content }: { content: KelasKuliahJadwal }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Presensi Mahasiswa</FieldLegend>
         <FieldGroup>
            <DataTable
               usePagination={false}
               showTotal={false}
               columns={columns(content?.presensi_mahasiswa)}
               data={content?.kelas_kuliah?.krs_detail ?? []}
            />
         </FieldGroup>
      </FieldSet>
   );
}

const columns = (presensiMahasiswa: PresensiMahasiswa[]) =>
   defineColumns<KrsDetail>()([
      {
         header: "no",
         meta: { className: "text-center w-20" },
         cell: ({ row }) => row.index + 1,
      },
      {
         header: "nim",
         accessorKey: "krs.riwayat_pendidikan.nim",
      },
      {
         header: "nama mahasiswa",
         accessorKey: "krs.riwayat_pendidikan.mahasiswa.nama_mahasiswa",
      },
      {
         header: "angkatan",
         meta: { className: "text-center" },
         accessorKey: "krs.riwayat_pendidikan.angkatan",
      },
      {
         header: "status",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return presensiMahasiswa?.find((e) => e.id_riwayat_pendidikan === original?.krs?.id_riwayat_pendidikan)?.status_hadir?.nama;
         },
      },
      {
         header: "keterangan",
         cell: ({ row }) => {
            const { original } = row;
            return presensiMahasiswa?.find((e) => e.id_riwayat_pendidikan === original?.krs?.id_riwayat_pendidikan)?.keterangan;
         },
      },
   ]);
