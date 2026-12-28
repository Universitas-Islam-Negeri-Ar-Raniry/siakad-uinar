import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint as endpointPendaftar, type PendaftarDetail } from "@/pages/pendaftar/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { lazy } from "react";
import type { SyaratSeleksiRow } from "../utils";

const FotoPendaftar = lazy(() => import("@/pages/pendaftar/detail/[id]/component/foto"));
const Berkas = lazy(() => import("@/pages/pendaftar/detail/[id]/component/berkas"));

type Props = Readonly<{
   pendaftar: Pick<SyaratSeleksiRow, "id" | "nama_mahasiswa" | "kode_pendaftar"> | null;
   open: boolean;
   onOpenChange: (open: boolean) => void;
}>;

/** Pas foto dan berkas administrasi; isi dimuat dari detail pendaftar agar komponen detail bisa dipakai ulang. */
function IsiVerifikasi({ id }: Readonly<{ id: string }>) {
   const { content, isLoading } = useGetQueryDetail<PendaftarDetail>({ endpoint: endpointPendaftar, id });
   // Hook mengembalikan objek kosong sebelum data datang; cocokkan id agar tidak merender detail pendaftar lain.
   const siap = !isLoading && content.id === id;

   return (
      <Skeleton loading={!siap} name="seleksi_syarat_seleksi_dialog">
         {siap && (
            <BoneSuspense name="seleksi_syarat_seleksi_dialog">
               <div className="space-y-6">
                  <FotoPendaftar content={content} />
                  <Berkas content={content} />
               </div>
            </BoneSuspense>
         )}
      </Skeleton>
   );
}

/** Verifikasi pas foto dan berkas administrasi dari tabel rekap syarat. */
export default function DialogVerifikasi({ pendaftar, open, onOpenChange }: Props) {
   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
               <DialogTitle>{pendaftar?.nama_mahasiswa ?? "Syarat pendaftar"}</DialogTitle>
               <DialogDescription className="font-mono tabular-nums">{pendaftar?.kode_pendaftar}</DialogDescription>
            </DialogHeader>
            {pendaftar && <IsiVerifikasi id={pendaftar.id} />}
         </DialogContent>
      </Dialog>
   );
}
