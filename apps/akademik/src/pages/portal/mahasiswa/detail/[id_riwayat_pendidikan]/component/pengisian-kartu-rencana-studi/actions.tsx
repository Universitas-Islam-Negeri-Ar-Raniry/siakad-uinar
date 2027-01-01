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
import { Plus, Send } from "lucide-react";
import { endpoint } from "../../utils";
import { isKrsBisaDiubah, segarkanKrs, useKrsTersimpan } from "./krs-tersimpan";

type Props = {
   id_riwayat_pendidikan: string;
   onTambah: () => void;
};

export function PengisianKrsActions({ id_riwayat_pendidikan, onTambah }: Readonly<Props>) {
   const { krs, isLoading, error } = useKrsTersimpan(id_riwayat_pendidikan);
   const { mutateAsync, isPending } = usePutMutation<Record<string, never>>(`${endpoint}/pengisian-krs/${krs.id}`);

   if (isLoading || error || !isKrsBisaDiubah(krs)) {
      return null;
   }

   const handleAjukan = () => {
      // Status bisa berubah di tempat lain, jadi data disegarkan juga saat pengajuan ditolak.
      gooeyToast.promise(mutateAsync({}).finally(segarkanKrs), {
         loading: "Mengajukan KRS...",
         success: "KRS berhasil diajukan.",
         error: (err: unknown) => (err as { message?: string })?.message ?? "Terjadi kesalahan. Silakan coba lagi.",
         timing: { displayDuration: 4000 },
      });
   };

   return (
      <>
         <Button variant="outline" onClick={onTambah} disabled={isPending}>
            <Plus /> Tambah Kelas
         </Button>
         <AlertDialog>
            <AlertDialogTrigger asChild>
               <Button disabled={isPending || !krs.krs_detail?.length}>{isPending ? <Spinner /> : <Send />} Ajukan KRS</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
               <AlertDialogHeader>
                  <AlertDialogTitle>Ajukan KRS ini?</AlertDialogTitle>
                  <AlertDialogDescription>
                     KRS akan menunggu persetujuan. Kelasnya tidak bisa ditambah atau dihapus kecuali KRS dikembalikan.
                  </AlertDialogDescription>
               </AlertDialogHeader>
               <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction onClick={handleAjukan}>Ajukan</AlertDialogAction>
               </AlertDialogFooter>
            </AlertDialogContent>
         </AlertDialog>
      </>
   );
}
