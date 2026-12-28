import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ItemGroup } from "@/components/ui/item";
import { motion, useReducedMotion } from "framer-motion";
import { CloudSync } from "lucide-react";
import SyncItem from "./component/sync-item";
import { syncItems } from "./sync-config";

const daftarSumber = [...new Set(syncItems.map((item) => item.source))];

export default function Index() {
   const reduceMotion = useReducedMotion();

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
               <section key={sumber} aria-label={`Sumber ${sumber}`} className="flex flex-col gap-3 not-first-of-type:mt-4">
                  <h2 className="text-lg font-semibold">{sumber}</h2>
                  <ItemGroup className="gap-2.5">
                     {syncItems
                        .filter((item) => item.source === sumber)
                        .map((item, index) => (
                           <motion.div
                              key={item.id}
                              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.2, delay: index * 0.02 }}
                           >
                              <SyncItem {...item} />
                           </motion.div>
                        ))}
                  </ItemGroup>
               </section>
            ))
         )}
      </div>
   );
}
