import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Building2, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
import type { SyaratYudisiumMaster } from "@/lib/types/syarat_yudisium_master";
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
         title="Syarat Yudisium Per Program Studi"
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
            <BoneSuspense name="perkuliahan_data_yudisium_syarat_yudisium_per_prodi_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<SyaratYudisiumMaster>()([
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
         header: "Unit",
         meta: {
            className: "w-full",
         },
         cell: ({ row }) => {
            const {
               periode,
               level = "universitas",
               syarat_yudisium_per_prodi,
               syarat_yudisium_fakultas,
               syarat_yudisium_prodi,
            } = row.original;

            const currentLevel = level === "fakultas" || level === "program_studi" || level === "universitas" ? level : "universitas";

            const levelLabel = {
               universitas: "Universitas",
               fakultas: "Fakultas",
               program_studi: "Program Studi",
            }[currentLevel];

            const syarat = syarat_yudisium_per_prodi ?? [];

            return (
               <div className="w-full">
                  <div className="rounded-xl p-4">
                     <div className="flex items-start gap-3">
                        {/* Icon */}
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                           <Building2 className="size-5" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-3">
                           {/* Header */}
                           <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                 <p className="font-semibold leading-tight">
                                    {currentLevel === "universitas"
                                       ? "UIN Ar-Raniry Banda Aceh"
                                       : currentLevel === "fakultas"
                                         ? "Fakultas"
                                         : "Program Studi"}
                                 </p>

                                 <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                                    <span>{periode?.nama ?? "-"}</span>
                                    <span>•</span>
                                    <span>{levelLabel}</span>
                                 </div>
                              </div>

                              <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                                 {levelLabel}
                              </span>
                           </div>

                           {/* Unit */}
                           {currentLevel === "universitas" && (
                              <p className="text-sm leading-relaxed text-muted-foreground">
                                 Pengaturan ini akan diterapkan secara global ke seluruh unit di bawah UIN Ar-Raniry Banda Aceh.
                              </p>
                           )}

                           {currentLevel === "fakultas" && (
                              <div className="rounded-lg bg-background/60 p-3">
                                 <p className="mb-2 text-xs font-medium text-muted-foreground">Unit Fakultas</p>

                                 <div className="flex flex-wrap gap-2">
                                    <span className="rounded-md bg-muted px-2.5 py-1.5 text-xs font-medium">
                                       {syarat_yudisium_fakultas?.fakultas.nama}
                                    </span>
                                 </div>
                              </div>
                           )}

                           {currentLevel === "program_studi" && (
                              <div className="rounded-lg bg-background/60 p-3">
                                 <p className="mb-2 text-xs font-medium text-muted-foreground">Unit Program Studi</p>

                                 <div className="flex flex-wrap gap-2">
                                    <span className="rounded-md bg-muted px-2.5 py-1.5 text-xs font-medium">
                                       {joinNullable(
                                          syarat_yudisium_prodi?.program_studi.tingkat_pend.jenjang,
                                          syarat_yudisium_prodi?.program_studi.nama,
                                       )}
                                    </span>
                                 </div>
                              </div>
                           )}

                           {/* Syarat */}
                           <div className="pt-1">
                              <div className="mb-2 flex items-center justify-between">
                                 <span className="text-sm font-medium">Syarat Yudisium</span>

                                 <span className="rounded-md bg-background px-2 py-1 text-xs font-medium text-muted-foreground">
                                    {syarat.length} syarat
                                 </span>
                              </div>

                              {syarat.length > 0 ? (
                                 <div className="grid gap-2">
                                    {syarat.map((item, index) => (
                                       <div key={index} className="flex items-start gap-2 rounded-lg bg-background/70 px-3 py-2.5">
                                          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                                             {index + 1}
                                          </span>

                                          <div className="min-w-0 flex-1">
                                             <p className="text-sm leading-relaxed">{item.syarat_yudisium?.nama ?? "-"}</p>

                                             <div className="mt-1 flex flex-wrap gap-1.5">
                                                {item.wajib === "IYA" && (
                                                   <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-medium text-destructive">
                                                      Wajib
                                                   </span>
                                                )}

                                                {item.upload_berkas === "IYA" && (
                                                   <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                                                      Upload Berkas
                                                   </span>
                                                )}
                                             </div>
                                          </div>
                                       </div>
                                    ))}
                                 </div>
                              ) : (
                                 <div className="rounded-lg bg-background/50 px-3 py-4 text-center">
                                    <p className="text-xs text-muted-foreground">Belum ada syarat yudisium.</p>
                                 </div>
                              )}
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            );
         },
      },
   ]);
