import { GagalMemuat } from "@/components/gagal-memuat";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { ItemGroup } from "@/components/ui/item";
import { motion, useReducedMotion } from "framer-motion";
import { CloudSync, Search } from "lucide-react";
import { useState } from "react";
import SyncItem from "./component/sync-item";
import { syncItems } from "./sync-config";
import { useStatusSinkron } from "./use-status-sinkron";

const daftarSumber = [...new Set(syncItems.map((item) => item.source))];

export default function Index() {
   const reduceMotion = useReducedMotion();
   const { statusUntuk, adaData, isLoading, error, refetch } = useStatusSinkron();
   const [cari, setCari] = useState("");

   // Tanpa status, kartu akan tampil "Belum dijalankan" padahal prosesnya mungkin sedang berjalan.
   if (error && !adaData) {
      return <GagalMemuat title="Status sinkronisasi" onRetry={() => void refetch()} />;
   }

   const kataKunci = cari.trim().toLowerCase();
   const tampil = syncItems.filter((item) => `${item.title} ${item.description} ${item.source}`.toLowerCase().includes(kataKunci));
   const sumberTampil = daftarSumber.filter((sumber) => tampil.some((item) => item.source === sumber));

   return (
      <div className="flex flex-col gap-4">
         <div className="space-y-1">
            <h1 className="text-xl font-semibold">Sinkronisasi Data</h1>
            <p className="text-sm text-muted-foreground">Unduh data referensi dari sistem eksternal ke database SIAKAD.</p>
         </div>
         {syncItems.length === 0 ? (
            <Empty className="border">
               <EmptyHeader>
                  <EmptyMedia variant="icon">
                     <CloudSync />
                  </EmptyMedia>
                  <EmptyTitle>Belum ada fasilitas download</EmptyTitle>
                  <EmptyDescription>Tambahkan fasilitas download di sync-config.ts.</EmptyDescription>
               </EmptyHeader>
            </Empty>
         ) : (
            <>
               <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <InputGroup className="sm:max-w-sm">
                     <InputGroupInput
                        type="search"
                        aria-label="Cari data sinkronisasi"
                        placeholder="Cari nama data atau sumber"
                        value={cari}
                        onChange={(event) => setCari(event.target.value)}
                     />
                     <InputGroupAddon>
                        <Search />
                     </InputGroupAddon>
                  </InputGroup>
                  <p className="text-sm text-muted-foreground" aria-live="polite">
                     {kataKunci ? `${tampil.length} dari ${syncItems.length} data` : `${syncItems.length} data`}
                  </p>
               </div>

               {tampil.length === 0 && (
                  <p className="rounded-2xl border p-4 text-sm text-muted-foreground">Tidak ada data yang cocok dengan pencarian.</p>
               )}

               {sumberTampil.map((sumber) => (
                  <section key={sumber} aria-label={`Sumber ${sumber}`} className="@container flex flex-col gap-3 not-first-of-type:mt-4">
                     <h2 className="text-lg font-semibold">{sumber}</h2>
                     <ItemGroup className="grid grid-cols-1 gap-2.5 @xl:grid-cols-2 @4xl:grid-cols-3">
                        {tampil
                           .filter((item) => item.source === sumber)
                           .map((item, index) => (
                              <motion.div
                                 key={item.id}
                                 className="min-w-0"
                                 initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                                 animate={{ opacity: 1, y: 0 }}
                                 transition={{ duration: 0.2, delay: index * 0.02 }}
                              >
                                 <SyncItem {...item} content={statusUntuk(item.endpoint)} isLoading={isLoading} refetch={refetch} />
                              </motion.div>
                           ))}
                     </ItemGroup>
                  </section>
               ))}
            </>
         )}
      </div>
   );
}
