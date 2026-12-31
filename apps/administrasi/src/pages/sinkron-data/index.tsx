import { GagalMemuat } from "@/components/gagal-memuat";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ItemGroup } from "@/components/ui/item";
import { motion, useReducedMotion } from "framer-motion";
import { CloudSync } from "lucide-react";
import SyncItem from "./component/sync-item";
import { syncItems } from "./sync-config";
import { useStatusSinkron } from "./use-status-sinkron";

const daftarSumber = [...new Set(syncItems.map((item) => item.source))];

export default function Index() {
   const reduceMotion = useReducedMotion();
   const { statusUntuk, adaData, isLoading, error, refetch } = useStatusSinkron();

   // Tanpa status, kartu akan tampil "Belum dijalankan" padahal prosesnya mungkin sedang berjalan.
   if (error && !adaData) {
      return <GagalMemuat title="Status sinkronisasi" onRetry={() => void refetch()} />;
   }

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
            daftarSumber.map((sumber) => (
               <section key={sumber} aria-label={`Sumber ${sumber}`} className="@container flex flex-col gap-3 not-first-of-type:mt-4">
                  <h2 className="text-lg font-semibold">{sumber}</h2>
                  <ItemGroup className="grid grid-cols-1 gap-2.5 @xl:grid-cols-2 @4xl:grid-cols-3">
                     {syncItems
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
            ))
         )}
      </div>
   );
}
