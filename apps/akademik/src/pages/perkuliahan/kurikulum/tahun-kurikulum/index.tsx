import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { formatTanggalID } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/perkuliahan/kurikulum/tahun-kurikulum";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<TahunKurikulum>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<TahunKurikulum, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "tahun",
         header: "tahun",
      },
      {
         accessorKey: "tanggal_awal",
         header: "tanggal awal",
         cell: ({ getValue }: CellContext<TahunKurikulum, unknown>) => {
            return formatTanggalID(String(getValue()));
         },
      },
      {
         accessorKey: "tanggal_akhir",
         header: "tanggal akhir",
         cell: ({ getValue }: CellContext<TahunKurikulum, unknown>) => {
            return formatTanggalID(String(getValue()));
         },
      },
      {
         accessorKey: "periode.nama",
         header: "mulai berlaku",
      },
      {
         accessorKey: "keterangan",
         header: "keterangan",
      },
      {
         header: "program studi",
         meta: {
            className: "text-center",
         },
         columns: [
            {
               header: "obe",
               meta: {
                  className: "text-center",
               },
               cell: ({ row }) => {
                  const { original } = row;
                  const { kurikulum_prodi } = original;

                  return kurikulum_prodi.filter((item) => item.jenis === "OBE").length;
               },
            },
            {
               header: "non obe",
               meta: {
                  className: "text-center",
               },
               cell: ({ row }) => {
                  const { original } = row;
                  const { kurikulum_prodi } = original;

                  return kurikulum_prodi.filter((item) => item.jenis !== "OBE").length;
               },
            },
         ],
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Tahun Kurikulum"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
      />
   );
}
