import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { defineColumns } from "@/lib/define-columns";
import { defaultParams, endpoint, type Params } from "./utils";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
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
         title="Jenis Aktivitas"
         endpoint={endpoint}
         columns={columns}
         params={params}
         searchNode={
            <BoneSuspense name="data_pelengkap_jenis_aktivitas_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} />
            </BoneSuspense>
         }
      />
   );
}

const columns = defineColumns<JenisAktivitasMahasiswa>()([
   {
      accessorKey: "id",
      cell: ({ getValue }) => {
         return <DataTableAction url={endpoint} id={String(getValue())} useDetail={false} useDelete={false} />;
      },
      meta: {
         className: "w-25 text-center",
      },
   },
   {
      header: "nama kegiatan",
      accessorKey: "nama",
   },
   {
      header: "nama kegiatan (EN)",
      accessorKey: "nama_en",
   },
   {
      header: "deskripsi kegiatan",
      accessorKey: "deskripsi_kegiatan",
   },
]);
