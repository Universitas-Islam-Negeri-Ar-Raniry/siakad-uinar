import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
import type { AturanTugasAkhir } from "@/lib/types/aturan_tugas_akhir";
import type { LevelAturanTugasAkhir } from "@/lib/types/level_aturan_tugas_akhir";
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
         title="Aturan Tugas Akhir"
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
            <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_filter">
               <Filter search={search} setSearch={setSearch} params={params} setParams={setParams} handleSearch={handleSearch} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<
      AturanTugasAkhir & {
         _count: {
            tahap_aturan_tugas_akhir: number;
         };
      }
   >()([
      {
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useEdit={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "periode mulai berlaku",
         accessorKey: "periode.nama",
      },
      {
         header: "unit",
         cell: ({ row }) => {
            const { original } = row;

            const level = original?.level as LevelAturanTugasAkhir;

            switch (level) {
               case "UNIVERSITAS":
                  return "UIN Ar - Raniry Banda Aceh";
               case "FAKULTAS":
                  return original?.fakultas?.nama;
               case "PROGRAM_STUDI":
                  return joinNullable(original?.program_studi?.tingkat_pend?.jenjang, original?.program_studi?.nama);
               default:
                  return "";
            }
         },
      },
      {
         header: "jenis tugas akhir",
         accessorKey: "jenis_aktivitas_mahasiswa.nama",
      },
      {
         header: "keterangan",
         cell: ({ row }) => {
            const { original } = row;

            const jumlahTahap = original?._count?.tahap_aturan_tugas_akhir ?? 0;

            if (jumlahTahap > 0) {
               return `Terdapat ${jumlahTahap} tahap`;
            }
         },
      },
   ]);
