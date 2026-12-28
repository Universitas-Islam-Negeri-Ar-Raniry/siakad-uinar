import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { defineColumns } from "@/lib/define-columns";
import { endpoint } from "./utils";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import { joinNullable } from "@/lib/utils";

export default function Index() {
   return <CardTable title="Validasi Aktivitas" endpoint={endpoint} columns={columns} />;
}

const columns = defineColumns<RiwayatPendidikan>()([
   {
      accessorKey: "id",
      cell: ({ getValue }) => {
         return <DataTableAction url={endpoint} id={String(getValue())} useEdit={false} useDelete={false} useDetail={true} />;
      },
      meta: {
         className: "w-20 text-center",
      },
   },
   {
      header: "nim",
      accessorKey: "nim",
   },
   {
      header: "nama",
      accessorKey: "mahasiswa.nama_mahasiswa",
   },
   {
      header: "angkatan",
      accessorKey: "angkatan",
      meta: { className: "text-center" },
   },
   {
      header: "program studi",
      cell: ({ row }) => {
         const { original } = row;
         return joinNullable(original?.program_studi?.tingkat_pend?.jenjang, original?.program_studi?.nama);
      },
   },
]);
