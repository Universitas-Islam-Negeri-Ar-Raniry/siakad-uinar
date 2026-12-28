import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { RuangKuliah } from "@/lib/types/ruang_kuliah";
import { joinNullable } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
import { lazy, useState } from "react";
import { BoneSuspense } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filters"));

const columns = (onDelete: (id: string) => void) =>
   defineColumns<RuangKuliah>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<RuangKuliah, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "kode",
         header: "kode",
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
      {
         accessorKey: "fakultas.nama",
         header: "lokasi",
         cell: ({ row }: CellContext<RuangKuliah, unknown>) => {
            const { original } = row;
            return joinNullable(
               original.fakultas?.nama,
               joinNullable(original.program_studi?.tingkat_pend.jenjang, original.program_studi?.nama),
            );
         },
      },
      {
         accessorKey: "keterangan",
         header: "keterangan",
      },
      {
         accessorKey: "kapasitas",
         header: "kapasitas",
         meta: {
            className: "text-center",
         },
      },
   ]);

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Ruang Kuliah"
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
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_ruang_kuliah_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} />
            </BoneSuspense>
         }
      />
   );
}
