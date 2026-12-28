import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { queryClient } from "@/hooks/queryClient";
import { usePutMutation } from "@/hooks/use-put-mutation";
import { cn } from "@/lib/utils";
import { CircleCheck, PhoneOutgoing } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { endpoint, ringkasanEndpoint, type IyaTidak, type KelengkapanRow } from "../utils";

/** Toggle status dihubungi (pola One Day Service). Tampilan langsung berubah dan kembali bila simpan gagal. */
export default function TandaDihubungi({ row }: Readonly<{ row: KelengkapanRow }>) {
   const ubah = usePutMutation<{ sudah_dihubungi: IyaTidak }>(`${endpoint}/${row.id}/dihubungi`);
   const [sementara, setSementara] = useState<IyaTidak | null>(null);
   const sudah = (sementara ?? row.sudah_dihubungi) === "IYA";

   const toggle = () => {
      const baru: IyaTidak = sudah ? "TIDAK" : "IYA";
      setSementara(baru);
      ubah.mutate(
         { sudah_dihubungi: baru },
         {
            onSuccess: async () => {
               await Promise.all([queryClient.invalidateQueries({ queryKey: [endpoint] }), queryClient.invalidateQueries({ queryKey: [ringkasanEndpoint] })]);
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
         title={sudah ? "Klik untuk membatalkan tanda sudah dihubungi" : "Tandai pendaftar ini sudah dihubungi"}
         className={cn(
            "min-w-40 justify-start rounded-full transition-colors",
            sudah &&
               "border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 hover:text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900",
         )}
      >
         {ubah.isPending ? <Spinner /> : <Ikon aria-hidden />}
         {sudah ? "Sudah dihubungi" : "Tandai dihubungi"}
      </Button>
   );
}
