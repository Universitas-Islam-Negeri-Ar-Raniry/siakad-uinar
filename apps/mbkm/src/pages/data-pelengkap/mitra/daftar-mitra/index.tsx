import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { Instansi } from "@/lib/types/instansi";
import { FileText, Plus } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { BoneSuspense } from "boneyard-js/react";
import { defaultParams, endpoint, type Params } from "./utils";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Daftar Mitra"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
         params={params}
         searchNode={
            <BoneSuspense name="data_pelengkap_mitra_daftar_mitra_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
            </BoneSuspense>
         }
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<Instansi>()([
      {
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "nama",
         accessorKey: "nama",
      },
      {
         header: "jenis mitra",
         accessorKey: "jenis_mitra.nama",
      },
      {
         header: "jenis industri",
         accessorKey: "jenis_industri.nama",
      },
      {
         header: "ukuran mitra",
         accessorKey: "ukuran_mitra.nama",
      },
      {
         header: "wilayah",
         accessorKey: "wilayah.nama",
      },
      {
         header: "telepon",
         accessorKey: "telepon",
      },
      {
         header: "MoU",
         accessorKey: "link_file_mou",
         cell: ({ getValue }) => {
            const link = getValue();

            return link ? (
               <a href={String(link)} target="_blank" rel="noopener noreferrer" className="inline-flex text-primary" title="Lihat MoU">
                  <FileText className="size-4" />
               </a>
            ) : (
               "-"
            );
         },
         meta: {
            className: "w-20 text-center",
         },
      },
   ]);
