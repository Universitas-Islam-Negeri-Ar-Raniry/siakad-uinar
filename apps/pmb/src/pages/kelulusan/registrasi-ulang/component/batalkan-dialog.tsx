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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { Undo2 } from "lucide-react";
import { endpoint, ringkasanEndpoint, type RegistrasiUlangRow } from "../utils";

/** Batalkan konfirmasi yang belum lunas agar pendaftar bisa mengisi ulang di portal. */
export default function BatalkanDialog({ row, onBerhasil }: Readonly<{ row: Pick<RegistrasiUlangRow, "id" | "nama_mahasiswa">; onBerhasil?: () => void }>) {
   const hapus = useDeleteMutation({
      url: endpoint,
      refetchQuery: [[endpoint], [ringkasanEndpoint]],
      onSuccessCallback: (res) => {
         if (res.success) onBerhasil?.();
      },
   });

   return (
      <AlertDialog>
         <Tooltip>
            <TooltipTrigger asChild>
               <AlertDialogTrigger asChild>
                  <Button variant="outline" size="icon" aria-label={`Batalkan konfirmasi ${row.nama_mahasiswa}`}>
                     <Undo2 aria-hidden="true" />
                  </Button>
               </AlertDialogTrigger>
            </TooltipTrigger>
            <TooltipContent>Batalkan konfirmasi daftar ulang</TooltipContent>
         </Tooltip>
         <AlertDialogContent>
            <AlertDialogHeader>
               <AlertDialogTitle>Batalkan konfirmasi daftar ulang {row.nama_mahasiswa}?</AlertDialogTitle>
               <AlertDialogDescription>Jawaban kuesioner ikut dihapus dan pendaftar bisa mengisi ulang di portal.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
               <AlertDialogCancel>Kembali</AlertDialogCancel>
               <AlertDialogAction variant="destructive" onClick={() => hapus.mutate(row.id)}>
                  Batalkan konfirmasi
               </AlertDialogAction>
            </AlertDialogFooter>
         </AlertDialogContent>
      </AlertDialog>
   );
}
