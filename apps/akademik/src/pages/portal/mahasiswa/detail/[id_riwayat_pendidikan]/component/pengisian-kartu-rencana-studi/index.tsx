import { endpoint, type DetailProps } from "../../utils";
import type { Krs } from "@/lib/types/krs";
import { Skeleton } from "boneyard-js/react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { StatusKrsBadge } from "@/components/status-krs-badge";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { getNamaHari, joinNullable } from "@/lib/utils";
import { defineColumns } from "@/lib/define-columns";
import type { KrsDetail } from "@/lib/types/krs_detail";
import DataTableAction from "@/components/data-table-action";
import { isNonEmptyArray } from "@tanstack/react-form";
import { isKrsBisaDiubah, segarkanKrs, useKrsTersimpan } from "./krs-tersimpan";

const getKeterangan = (krs: Partial<Krs>): string => {
   if (!krs.krs_detail?.length) return "Belum ada kelas yang dipilih pada periode aktif.";
   if (krs.status === "PENGAJUAN")
      return "KRS sedang menunggu persetujuan. Kembalikan lewat menu Persetujuan KRS bila kelasnya perlu diubah.";
   if (krs.status === "DISETUJUI") return "KRS sudah disetujui. Buka kembali lewat menu Persetujuan KRS bila kelasnya perlu diubah.";

   return "Periksa kelas di bawah, lalu ajukan KRS untuk disetujui.";
};

export default function Index({ content }: { content: DetailProps }) {
   const { krs, isLoading, error, refetch } = useKrsTersimpan(String(content.riwayat_pendidikan.id));

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/pengisian-kartu-rencana-studi`,
      onSuccessCallback: (res) => {
         if (res.success) {
            segarkanKrs();
         }
      },
   });

   if (error) {
      return (
         <div className="mt-4 space-y-2">
            <p className="text-muted-foreground text-sm">KRS gagal dimuat.</p>
            <Button variant="outline" onClick={() => refetch()}>
               Coba lagi
            </Button>
         </div>
      );
   }

   const kelas = krs.krs_detail ?? [];

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <div className="mb-4 space-y-1">
            <StatusKrsBadge status={krs.status} />
            <p className="text-muted-foreground text-sm">{getKeterangan(krs)}</p>
            {krs.status === "DRAFT" && krs.catatan && (
               <p className="text-sm whitespace-pre-line wrap-anywhere">Catatan pengembalian: {krs.catatan}</p>
            )}
         </div>
         <DataTable
            usePagination={false}
            total={kelas.length}
            data={kelas}
            columns={columns((id: string) => handleDelete.mutate(id), isKrsBisaDiubah(krs))}
         />
      </Skeleton>
   );
}

const columns = (onDelete: (id: string) => void, bisaDiubah: boolean) =>
   defineColumns<KrsDetail>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return <DataTableAction id={id} useDetail={false} onDelete={onDelete} useEdit={false} useDelete={bisaDiubah} />;
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "kode mk",
         accessorKey: "kelas_kuliah.matakuliah.kode",
      },
      {
         header: "nama mk",
         accessorKey: "kelas_kuliah.matakuliah.nama",
      },
      {
         header: "sks",
         accessorKey: "kelas_kuliah.matakuliah.sks",
         meta: { className: "text-center" },
      },
      {
         header: "kelas",
         accessorKey: "kelas_kuliah.nama",
         meta: { className: "text-center" },
      },
      {
         header: "jadwal",
         cell: ({ row }) => {
            const { original } = row;

            const jadwal = original?.kelas_kuliah?.kelas_kuliah_jadwal ?? [];

            if (isNonEmptyArray(jadwal)) {
               return `${getNamaHari(jadwal[0].tanggal)}, ${joinNullable(String(jadwal[0].jam_mulai?.waktu), String(jadwal[0].jam_selesai?.waktu), jadwal[0].ruang_kuliah?.nama)}`;
            }
         },
      },
      {
         header: "semester",
         accessorKey: "kelas_kuliah.matakuliah_kurikulum.semester",
         meta: { className: "text-center" },
      },
   ]);
