import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import type { PeriodeYudisium } from "@/lib/types/periode_yudisium";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { StatusPublishBadge } from "@/components/status-publish-badge";
import { ProgramStudiYudisiumCell } from "./component/program-studi-yudisium-cell";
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
         title="Periode Yudisium"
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
            <BoneSuspense name="perkuliahan_data_yudisium_periode_filter">
               <Filter handleSearch={handleSearch} search={search} setSearch={setSearch} params={params} setParams={setParams} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<PeriodeYudisium>()([
      {
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-10 text-center",
         },
      },
      {
         header: "periode",
         accessorKey: "periode.nama",
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
      {
         header: "tanggal pendaftaran",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(formatTanggalID(original.tanggal_awal_pendaftaran), formatTanggalID(original.tanggal_akhir_pendaftaran));
         },
      },
      {
         header: "sebaran program studi",
         cell: ({ row }) => {
            return <ProgramStudiYudisiumCell programStudiYudisium={row.original.program_studi_yudisium} />;
         },
      },
      {
         header: "predikat otomatis",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.predikat_otomatis} />;
         },
      },
      {
         header: "status",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusPublishBadge status={original.status} />;
         },
      },
   ]);
