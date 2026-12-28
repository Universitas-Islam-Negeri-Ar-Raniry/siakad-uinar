import CardTable from "@/components/card-table";
import { defaultParams, endpoint } from "./utils";
import type { PertanyaanKuesioner } from "@/lib/types/pertanyaan_kuesioner";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { lazy, useState } from "react";
import { ButtonGroup } from "@/components/ui/button-group";
import DialogSalinData from "./component/dialog-salin-data";
import { BoneSuspense } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filter"));

const columns = (onDelete: (id: string) => void) =>
   defineColumns<PertanyaanKuesioner>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return <DataTableAction url={endpoint} id={id} useDetail={false} onDelete={onDelete} />;
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "periode",
         accessorKey: "periode.nama",
      },
      {
         header: "pertanyaan",
         accessorKey: "pertanyaan",
      },
      {
         header: "kategori",
         accessorKey: "kategori_edom.nama",
      },
      {
         header: "tingkat",
         accessorKey: "tingkat_pend.keterangan",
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
         title="Pertanyaan Kuesioner"
         endpoint={endpoint}
         columns={columns}
         params={params}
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
            <BoneSuspense name="perkuliahan_kuesioner_pertanyaan_filter">
               <Filter search={search} setSearch={setSearch} params={params} setParams={setParams} handleSearch={handleSearch} />
            </BoneSuspense>
         }
      />
   );
}
