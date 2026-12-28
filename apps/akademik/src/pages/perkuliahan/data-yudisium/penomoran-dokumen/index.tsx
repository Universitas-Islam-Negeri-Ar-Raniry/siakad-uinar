import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import { endpoint } from "./utils";
import type { PesertaYudisium } from "@/lib/types/peserta_yudisium";
import { formatTanggalID } from "@/lib/utils";
import { lazy } from "react";
import { BoneSuspense } from "boneyard-js/react";

const CardActions = lazy(() => import("./component/card-actions"));

export default function Index() {
   return (
      <CardTable
         title="Penomoran Dokumen"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <BoneSuspense name="perkuliahan_data_yudisium_penomoran_dokumen_card_actions">
               <CardActions />
            </BoneSuspense>
         }
      />
   );
}

const columns = defineColumns<PesertaYudisium>()([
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
      header: "sk. yudisium",
      cell: ({ row }) => {
         const { original } = row;
         return (
            <>
               {original?.nomor_sk_yudisium}
               <br />
               {formatTanggalID(original?.tanggal_sk_yudisium)}
            </>
         );
      },
   },
   {
      header: "ijazah",
      cell: ({ row }) => {
         const { original } = row;
         return (
            <>
               {original?.nomor_ijazah_pt}
               <br />
               {formatTanggalID(original?.tanggal_ijazah)}
            </>
         );
      },
   },
   {
      header: "transkrip",
      cell: ({ row }) => {
         const { original } = row;
         return (
            <>
               {original?.nomor_transkrip}
               <br />
               {formatTanggalID(original?.tanggal_transkrip)}
            </>
         );
      },
   },
   {
      header: "ijazah nasional (pisn)",
      accessorKey: "nomor_ijazah_nasional",
   },
   {
      header: "tgl. pengambilan",
      meta: { tooltip: "Tanggal Pengambilan Ijazah" },
      cell: ({ row }) => {
         const { original } = row;
         return formatTanggalID(original?.tanggal_pengambilan_ijazah);
      },
   },
   {
      header: "skpi",
      cell: ({ row }) => {
         const { original } = row;
         return (
            <>
               {original?.nomor_skpi}
               <br />
               {formatTanggalID(original?.tanggal_skpi)}
            </>
         );
      },
   },
]);
