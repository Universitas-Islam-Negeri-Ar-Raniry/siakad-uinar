import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { useIsOperator } from "@/lib/akses-operator";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { joinNullable } from "@/lib/utils";
import { decode } from "html-entities";
import DOMPurify from "dompurify";
import { StatusTugasAkhirBadge } from "@/components/status-tugas-akhir-badge";
import DaftarPembimbing from "./component/daftar-pembimbing";

export default function Index() {
   const isOperator = useIsOperator();

   return (
      <CardTable
         title="Tugas Akhir Mahasiswa"
         endpoint={endpoint}
         columns={(onDelete) => columns(onDelete, isOperator)}
         cardAction={
            !isOperator && (
               <Button asChild>
                  <Link to={`${endpoint}/forms`}>
                     <Plus /> Tambah
                  </Link>
               </Button>
            )
         }
      />
   );
}

const columns = (onDelete: (id: string) => void, isOperator: boolean) =>
   defineColumns<TugasAkhir>()([
      {
         accessorKey: "id",
         cell: ({ getValue }) => {
            return (
               <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useEdit={!isOperator} useDelete={!isOperator} />
            );
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "mahasiswa",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  {original?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa}
                  <br />
                  {original?.riwayat_pendidikan?.nim}
               </>
            );
         },
      },
      {
         header: "program studi",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  {joinNullable(
                     original?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
                     original?.riwayat_pendidikan?.program_studi?.nama,
                  )}
                  <br />
                  {original?.riwayat_pendidikan?.periode?.nama}
               </>
            );
         },
      },
      {
         header: "judul",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  <b>{original?.tahap_aturan_tugas_akhir?.aturan_tugas_akhir?.jenis_aktivitas_mahasiswa?.nama}</b>
                  <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(decode(original?.judul)) }} />
               </>
            );
         },
      },
      {
         header: "pembimbing & penguji",
         cell: ({ row }) => {
            const { original } = row;
            const { dosen_pembimbing_ta } = original;

            return dosen_pembimbing_ta.length > 0 ? <DaftarPembimbing content={dosen_pembimbing_ta} /> : "";
         },
      },
      {
         header: "tahap",
         accessorKey: "tahap_aturan_tugas_akhir.tahap_tugas_akhir.nama",
      },
      {
         header: "nilai",
         meta: { className: "text-center" },
      },
      {
         header: "status",
         cell: ({ row }) => {
            const { original } = row;
            return <StatusTugasAkhirBadge status={original?.status} />;
         },
      },
   ]);
