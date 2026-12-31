import {
   AlertDialog,
   AlertDialogAction,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
   AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { Spinner } from "@/components/ui/spinner";
import { usePutMutation } from "@/hooks/use-put-mutation";
import { queryClient } from "@/hooks/queryClient";
import { Check } from "lucide-react";
import { endpoint, type HasilSetujui } from "../utils";

type Props = {
   id_krs: string[];
   label: string;
   disabled?: boolean;
   onSelesai?: (hasil: HasilSetujui["data"]) => void;
};

export default function SetujuiKrs({ id_krs, label, disabled, onSelesai }: Readonly<Props>) {
   const { mutateAsync, isPending } = usePutMutation<{ id_krs: string[] }>(`${endpoint}/setujui`);

   const handleSetujui = () => {
      const kirim = mutateAsync({ id_krs }).then(async (hasil: HasilSetujui) => {
         await Promise.all(
            [endpoint, ...id_krs.map((id) => `${endpoint}/${id}`)].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
         );
         onSelesai?.(hasil.data);

         // Satu KRS yang dilewati berarti tindakan operator gagal, jadi alasannya tampil sebagai kesalahan.
         if (hasil.data.disetujui === 0) throw new Error(hasil.data.dilewati[0]?.alasan ?? "KRS tidak ditemukan.");

         return hasil;
      });

      gooeyToast.promise(kirim, {
         loading: "Menyetujui KRS...",
         success: (hasil: HasilSetujui) => hasil.message,
         error: (error: unknown) => (error as { message?: string })?.message ?? "Terjadi kesalahan. Silakan coba lagi.",
         timing: { displayDuration: 4000 },
      });
   };

   return (
      <AlertDialog>
         <AlertDialogTrigger asChild>
            <Button disabled={disabled || isPending || id_krs.length === 0}>
               {isPending ? <Spinner /> : <Check />} {label}
            </Button>
         </AlertDialogTrigger>
         <AlertDialogContent>
            <AlertDialogHeader>
               <AlertDialogTitle>{id_krs.length > 1 ? `Setujui ${id_krs.length} KRS?` : "Setujui KRS ini?"}</AlertDialogTitle>
               <AlertDialogDescription>
                  {id_krs.length > 1
                     ? "KRS yang tidak memenuhi syarat akan dilewati dan alasannya ditampilkan. Mahasiswa tidak bisa mengubah KRS yang sudah disetujui."
                     : "Mahasiswa tidak bisa mengubah KRS yang sudah disetujui."}
               </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
               <AlertDialogCancel>Batal</AlertDialogCancel>
               <AlertDialogAction onClick={handleSetujui}>Setujui</AlertDialogAction>
            </AlertDialogFooter>
         </AlertDialogContent>
      </AlertDialog>
   );
}
