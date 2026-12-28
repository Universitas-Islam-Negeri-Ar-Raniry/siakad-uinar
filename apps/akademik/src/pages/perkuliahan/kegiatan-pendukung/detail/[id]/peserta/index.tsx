import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { defineColumns } from "@/lib/define-columns";
import type { PesertaKegiatanPendukung } from "@/lib/types/peserta_kegiatan_pendukung";
import { endpoint } from "../../../utils";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQuery } from "@/hooks/use-get-query";
import type { KegiatanPendukung } from "@/lib/types/kegiatan_pendukung";
import { joinNullable, refetchByMatcher } from "@/lib/utils";
import { StatusIyaBukanBadge } from "@/components/status-iya-bukan-badge";
import { StatusSudahBelumBadge } from "@/components/status-sudah-belum-badge";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export default function Index({
   content,
   setDetailID,
   setOpenForms,
}: {
   content: KegiatanPendukung;
   setDetailID: Dispatch<SetStateAction<string>>;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
}) {
   const { results, total } = useGetQuery<PesertaKegiatanPendukung>({
      endpoint: `${endpoint}/peserta`,
      params: { id_kegiatan_pendukung: String(content?.id), id_periode: String(content?.id_periode) },
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/peserta`,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(`${endpoint}/peserta`);
         }
      },
   });

   return (
      <DataTable
         className="mt-4"
         total={total ?? 0}
         data={results ?? []}
         columns={columns((id: string) => handleDelete.mutate(id), setDetailID, setOpenForms)}
      />
   );
}

const columns = (
   onDelete: (id: string) => void,
   setDetailID: Dispatch<SetStateAction<string>>,
   setOpenForms: Dispatch<SetStateAction<boolean>>,
) =>
   defineColumns<PesertaKegiatanPendukung>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return (
               <DataTableAction
                  id={id}
                  useDetail={false}
                  onDelete={onDelete}
                  customEditButton={
                     <Button
                        className="h-6"
                        variant="outline"
                        onClick={() => {
                           setDetailID(id);
                           setOpenForms(true);
                        }}
                     >
                        <Edit />
                     </Button>
                  }
               />
            );
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "nim",
         accessorKey: "riwayat_pendidikan.nim",
      },
      {
         header: "nama mahasiswa",
         accessorKey: "riwayat_pendidikan.mahasiswa.nama_mahasiswa",
      },
      {
         header: "angkatan",
         meta: { className: "text-center" },
         accessorKey: "riwayat_pendidikan.angkatan",
      },
      {
         header: "semester",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;

            const statusSemester = original?.riwayat_pendidikan?.status_semester ?? [];
            return statusSemester.length > 0 ? statusSemester[0]?.semester : "";
         },
      },
      {
         header: "program studi",
         cell: ({ row }) => {
            const { original } = row;
            const prodi = original?.riwayat_pendidikan?.program_studi;
            return joinNullable(prodi?.tingkat_pend?.jenjang, prodi?.nama);
         },
      },
      {
         header: "nilai sudah diisi",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusSudahBelumBadge status={original.sudah_isi_nilai} />;
         },
      },
      {
         header: "ketua",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaBukanBadge status={original.apakah_ketua} />;
         },
      },
   ]);
