import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { queryClient } from "@/hooks/queryClient";
import { usePutMutation } from "@/hooks/use-put-mutation";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CircleCheck, PhoneOutgoing } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { URL_PEMINAT, URL_RINGKASAN, type PeminatRow } from "../utils";

type IyaTidak = "IYA" | "TIDAK";

/** Toggle status dihubungi. Tampilan langsung berubah (optimistic) dan kembali bila simpan gagal. */
export default function TandaDihubungi({ row }: Readonly<{ row: PeminatRow }>) {
   const reduceMotion = useReducedMotion();
   const ubah = usePutMutation<{ sudah_dihubungi: IyaTidak }>(`${URL_PEMINAT}/${row.id}/dihubungi`);
   const [sementara, setSementara] = useState<IyaTidak | null>(null);
   const sudah = (sementara ?? row.sudah_dihubungi) === "IYA";

   const toggle = () => {
      const baru: IyaTidak = sudah ? "TIDAK" : "IYA";
      setSementara(baru);
      ubah.mutate(
         { sudah_dihubungi: baru },
         {
            onSuccess: async () => {
               await Promise.all([
                  queryClient.invalidateQueries({ queryKey: [URL_PEMINAT] }),
                  queryClient.invalidateQueries({ queryKey: [URL_RINGKASAN] }),
               ]);
               setSementara(null);
            },
            onError: (error) => {
               setSementara(null);
               toast.error((error as { message?: string }).message ?? "Status dihubungi gagal disimpan.");
            },
         },
      );
   };

   const Ikon = sudah ? CircleCheck : PhoneOutgoing;
   return (
      <Button
         type="button"
         size="sm"
         variant="outline"
         aria-pressed={sudah}
         disabled={ubah.isPending}
         onClick={toggle}
         title={sudah ? "Klik untuk membatalkan tanda sudah dihubungi" : "Tandai peminat ini sudah dihubungi"}
         className={cn(
            "min-w-40 justify-start text-xs rounded-full transition-colors",
            sudah &&
               "border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 hover:text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900",
         )}
      >
         <AnimatePresence mode="wait" initial={false}>
            <motion.span
               key={ubah.isPending ? "muat" : sudah ? "sudah" : "belum"}
               className="flex items-center"
               initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={reduceMotion ? undefined : { scale: 0.6, opacity: 0 }}
               transition={{ duration: 0.15 }}
            >
               {ubah.isPending ? <Spinner /> : <Ikon aria-hidden />}
            </motion.span>
         </AnimatePresence>
         {sudah ? "Sudah dihubungi" : "Belum pernah dihubungi"}
      </Button>
   );
}
