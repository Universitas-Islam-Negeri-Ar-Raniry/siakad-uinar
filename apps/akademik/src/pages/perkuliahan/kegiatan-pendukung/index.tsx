import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
import type { KegiatanPendukung } from "@/lib/types/kegiatan_pendukung";
import { lazy, useState } from "react";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Kegiatan Pendukung"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
         searchNode={
            <BoneSuspense name="perkuliahan_kegiatan_pendukung_filter">
               <Filter search={search} setSearch={setSearch} params={params} setParams={setParams} handleSearch={handleSearch} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KegiatanPendukung>()([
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
         header: "periode",
         accessorKey: "periode.nama",
      },
      {
         header: "jenis",
         accessorKey: "jenis_kegiatan_pendukung.nama",
      },
      {
         header: "nama kegiatan",
         accessorKey: "nama",
      },
      {
         header: "unit",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(original.program_studi.tingkat_pend.jenjang, original.program_studi.nama);
         },
      },
      {
         header: "instansi",
         accessorKey: "instansi.nama",
      },
      {
         header: "mulai",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_mulai);
         },
      },
      {
         header: "selesai",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_selesai);
         },
      },
   ]);
