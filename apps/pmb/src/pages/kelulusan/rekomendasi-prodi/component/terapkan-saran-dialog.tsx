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
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { usePostMutation } from "@/hooks/use-post-mutation";
import { Wand2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { endpoint, pesanGalat } from "../utils";
import { muatUlangRekomendasi } from "./muat-ulang";

type Lingkup = { id_periode_pendaftaran: string; id_jenis_program: string };
/** `petunjuk`: alasan tombol mati, tampil sebagai tooltip. */
type Props = { params: Lingkup; disabled: boolean; petunjuk?: string };

export default function TerapkanSaranDialog({ params, disabled, petunjuk }: Readonly<Props>) {
   const [open, setOpen] = useState(false);
   const [timpa, setTimpa] = useState(false);
   const mutation = usePostMutation<Lingkup & { timpa: boolean }>(`${endpoint}/terapkan-saran`);
   const idTimpa = useId();

   const terapkan = () =>
      mutation.mutate(
         { ...params, timpa },
         {
            onSuccess: async (res: { message?: string }) => {
               await muatUlangRekomendasi();
               toast.success(res.message ?? "Saran diterapkan.");
               setOpen(false);
               setTimpa(false);
            },
            onError: (e) => toast.error(pesanGalat(e)),
         },
      );

   return (
      <AlertDialog open={open} onOpenChange={(next) => !mutation.isPending && setOpen(next)}>
         {/* Tombol disabled tidak menerima hover, jadi petunjuk dipasang di pembungkusnya. */}
         <span className="inline-flex" title={disabled ? petunjuk : undefined}>
            <AlertDialogTrigger asChild>
               <Button size="sm" disabled={disabled}>
                  <Wand2 aria-hidden="true" />
                  Terapkan saran sistem
               </Button>
            </AlertDialogTrigger>
         </span>
         <AlertDialogContent>
            <AlertDialogHeader>
               <AlertDialogTitle>Terapkan saran sistem?</AlertDialogTitle>
               <AlertDialogDescription>
                  Saran dihitung dari nilai akhir dan kuota: pendaftar diurut nilai, lalu direkomendasikan ke pilihan terkecil yang masih punya sisa kuota.
                  Tanpa centang di bawah, hanya pendaftar yang belum punya rekomendasi yang diisi. Bila dicentang, semua rekomendasi diganti saran, dan
                  rekomendasi pendaftar yang tidak punya saran (nilai belum lengkap atau kuota pilihannya penuh) dikosongkan.
               </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex items-center gap-2">
               <Checkbox id={idTimpa} checked={timpa} onCheckedChange={(v) => setTimpa(v === true)} disabled={mutation.isPending} />
               <Label htmlFor={idTimpa}>Timpa rekomendasi yang sudah diisi</Label>
            </div>
            <AlertDialogFooter>
               <AlertDialogCancel disabled={mutation.isPending}>Batal</AlertDialogCancel>
               <AlertDialogAction
                  disabled={mutation.isPending}
                  onClick={(event) => {
                     event.preventDefault();
                     terapkan();
                  }}
               >
                  {mutation.isPending ? <Spinner /> : null}
                  Terapkan
               </AlertDialogAction>
            </AlertDialogFooter>
         </AlertDialogContent>
      </AlertDialog>
   );
}
