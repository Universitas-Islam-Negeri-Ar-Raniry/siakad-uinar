import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { defineColumns } from "@/lib/define-columns";
import { defaultParams, endpoint, type Params } from "./utils";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { joinNullable } from "@/lib/utils";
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
         title="Settings Informasi"
         endpoint={endpoint}
         columns={columns}
         searchNode={
            <BoneSuspense name="kemahasiswaan_skip_settings_informasi_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = defineColumns<ProgramStudi>()([
   {
      accessorKey: "id",
      cell: ({ getValue }) => {
         return <DataTableAction url={endpoint} id={String(getValue())} useDelete={false} useDetail={true} useEdit={false} />;
      },
      meta: {
         className: "w-25 text-center",
      },
   },
   {
      header: "program studi",
      cell: ({ row }) => {
         const { original } = row;
         return joinNullable(original?.tingkat_pend?.jenjang, original?.nama);
      },
   },
   {
      header: "lama studi",
      accessorKey: "info_skpi.lama_studi",
   },
   {
      header: "jenis pendidikan",
      accessorKey: "info_skpi.jenis_pendidikan",
   },
   {
      header: "pendidikan lanjut",
      meta: { className: "text-center" },
      columns: [
         {
            header: "jenjang",
            cell: ({ row }) => {
               const { original } = row;
               return joinNullable(original?.info_skpi?.tingkat_pend?.jenjang, original?.info_skpi?.tingkat_pend?.keterangan);
            },
         },
         {
            header: "jenis",
            accessorKey: "info_skpi.jenis_pendidikan_lanjut",
         },
      ],
   },
   {
      header: "bahasa pengantar",
      accessorKey: "info_skpi.bahasa_pengantar",
   },
]);
