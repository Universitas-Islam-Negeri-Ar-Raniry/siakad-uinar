import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { Spinner } from "@/components/ui/spinner";
import { usePostMutation } from "@/hooks/use-post-mutation";
import { endpoint, type Kunci } from "../../utils";
import { IsiKunci } from "./isi-kunci";

export function LihatKunciDialog({ idAplikasi, kunci }: { idAplikasi: string; kunci: Kunci }) {
   // Key asli hanya ada di hasil mutasi ini dan dihapus lewat reset saat dialog ditutup.
   const { mutate, data, isPending, reset } = usePostMutation<object>(`${endpoint}/${idAplikasi}/kunci/${kunci.id}/lihat`);
   const isi: string | undefined = data?.data?.kunci;

   const lihat = () =>
      mutate({}, { onError: (galat) => gooeyToast.error(galat.message || "Key gagal ditampilkan. Coba lagi.") });

   return (
      <>
         <Button variant="outline" size="sm" disabled={isPending} onClick={lihat}>
            {isPending && <Spinner />} Lihat
         </Button>
         <Dialog open={Boolean(isi)} onOpenChange={(terbuka) => !terbuka && reset()}>
            <DialogContent>
               <DialogHeader>
                  <DialogTitle>Key siakad_{kunci.awalan}</DialogTitle>
                  <DialogDescription>Berikan key ini hanya kepada penanggung jawab aplikasi.</DialogDescription>
               </DialogHeader>
               {isi && <IsiKunci kunci={isi} onTutup={reset} />}
            </DialogContent>
         </Dialog>
      </>
   );
}
