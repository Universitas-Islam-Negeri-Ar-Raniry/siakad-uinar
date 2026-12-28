import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
import type { PosisiPekerjaan } from "@/lib/types/posisi_pekerjaan";
import { lazy, useState } from "react";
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
         title="Posisi Pekerjaan"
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
            <BoneSuspense name="data_pelengkap_mitra_posisi_pekerjaan_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} />
            </BoneSuspense>
         }
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<PosisiPekerjaan>()([
      {
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
   ]);
