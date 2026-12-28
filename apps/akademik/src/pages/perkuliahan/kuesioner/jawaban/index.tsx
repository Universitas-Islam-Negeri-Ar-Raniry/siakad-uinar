import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint } from "./utils";
import type { PilihanJawabanKuesioner } from "@/lib/types/pilihan_jawaban_kuesioner";
import { lazy, useState } from "react";
import { ButtonGroup } from "@/components/ui/button-group";
import DialogSalinData from "./component/dialog-salin-data";
import { BoneSuspense } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filter"));

const columns = (onDelete: (id: string) => void) =>
   defineColumns<PilihanJawabanKuesioner>()([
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
         accessorKey: "periode.nama",
         header: "periode",
      },
      {
         accessorKey: "tingkat_pend.keterangan",
         header: "tingkat pendidikan",
      },
      {
         accessorKey: "jawaban",
         header: "jawaban",
      },
      {
         accessorKey: "nilai",
         header: "nilai",
         meta: { className: "text-center" },
      },
   ]);

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Pilihan Jawaban Kuesioner"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <ButtonGroup>
               <DialogSalinData />
               <Button asChild>
                  <Link to={`${endpoint}/forms`}>
                     <Plus /> Tambah
                  </Link>
               </Button>
            </ButtonGroup>
         }
         searchNode={
            <BoneSuspense name="perkuliahan_kuesioner_jawaban">
               <Filter search={search} setSearch={setSearch} params={params} setParams={setParams} handleSearch={handleSearch} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}
