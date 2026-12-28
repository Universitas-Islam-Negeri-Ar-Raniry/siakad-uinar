import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import DataTableAction from "@/components/data-table-action";
import { defineColumns } from "@/lib/define-columns";
import type { ReferensiTugasAkhir } from "@/lib/types/referensi_tugas_akhir";
import { StatusAktifBadge } from "@/components/status-aktif-badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { lazy, useState } from "react";
import { BoneSuspense } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filter"));

const columns = (onDelete: (id: string) => void) =>
   defineColumns<ReferensiTugasAkhir>()([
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
         header: "nama",
         accessorKey: "nama",
      },
      {
         header: "aktif",
         cell: ({ row }) => {
            const { original } = row;
            return <StatusAktifBadge aktif={original.aktif} />;
         },
         meta: {
            className: "text-center w-30",
         },
      },
   ]);

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Record<string, string>>({});

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Referensi Tugas Akhir"
         endpoint={endpoint}
         columns={columns}
         params={params}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
         searchNode={
            <BoneSuspense name="perkuliahan_data_tugas_akhir_referensi_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
            </BoneSuspense>
         }
      />
   );
}
