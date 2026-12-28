import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { lazy, Suspense } from "react";
import type { PendaftarOdsRow } from "../utils";

const Berkas = lazy(() => import("@/pages/pendaftar/detail/[id]/component/berkas"));

type Props = {
   pendaftar: Pick<PendaftarOdsRow, "id" | "nama_mahasiswa" | "kode_pendaftar" | "finalisasi_data"> | null;
   open: boolean;
   onOpenChange: (open: boolean) => void;
};

/** Verifikasi berkas administrasi dari tabel ODS; memakai ulang komponen berkas halaman detail pendaftar. */
export default function DialogBerkas({ pendaftar, open, onOpenChange }: Readonly<Props>) {
   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
               <DialogTitle>{pendaftar?.nama_mahasiswa ?? "Berkas pendaftar"}</DialogTitle>
               <DialogDescription className="font-mono tabular-nums">{pendaftar?.kode_pendaftar}</DialogDescription>
            </DialogHeader>
            {pendaftar && (
               <Suspense
                  fallback={
                     <div className="flex justify-center py-8">
                        <Spinner />
                     </div>
                  }
               >
                  <Berkas content={pendaftar} />
               </Suspense>
            )}
         </DialogContent>
      </Dialog>
   );
}
