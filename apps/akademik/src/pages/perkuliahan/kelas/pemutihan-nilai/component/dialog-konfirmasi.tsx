import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogClose,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
   DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Eraser } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { endpoint, type KelasKuliahFormValuesRow } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { queryClient } from "@/hooks/queryClient";
import { withForm } from "@/hooks/form";
import { useStore } from "@tanstack/react-store";
import { resetServerErrors } from "@/hooks/reset-server-errors";

type ActiveSync = {
   createdAt: string;
   jobId: string;
   startedAt: string;
   status: string;
};

const isJobActive = (status: string | undefined) => status === "queued" || status === "processing";

export const DialogKonfirmasi = withForm({
   defaultValues: {
      kelas_kuliah: [] as KelasKuliahFormValuesRow[],
   },
   props: {
      isPending: false as boolean,
   },
   render: function Render({ form, isPending }) {
      const [showDiaload, setShowDiaload] = useState<boolean>(false);

      const { kelas_kuliah } = useStore(form.store, (state) => state.values);

      const selectedKelas = kelas_kuliah.filter((e) => e.checked === true).length;

      const { content } = useGetQueryDetail<ActiveSync>({
         endpoint,
         id: "active-sync",
         options: {
            refetchInterval: (query) => {
               const data = query.state.data as { data?: ActiveSync } | undefined;
               return isJobActive(data?.data?.status) ? 3000 : false;
            },
         },
      });

      const isDone = content?.status === "completed" || content?.status === "failed";

      useEffect(() => {
         if (isDone) {
            queryClient.invalidateQueries({ queryKey: [endpoint] });
         }
      }, [isDone]);

      const isLoadingPemutihan = isJobActive(content?.status);

      const handleSubmit = useCallback(async () => {
         resetServerErrors(form);
         await form.handleSubmit();
      }, [form]);

      return (
         <Dialog open={showDiaload && !isDone} onOpenChange={setShowDiaload}>
            <DialogTrigger asChild disabled={isLoadingPemutihan}>
               <Button disabled={isLoadingPemutihan || selectedKelas === 0} onClick={() => setShowDiaload(true)}>
                  {isLoadingPemutihan ? <Spinner /> : <Eraser />} Lakukan Pemutihan Nilai
               </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
               <DialogHeader>
                  <DialogTitle>Konfirmasi Pemutihan Nilai</DialogTitle>
                  <DialogDescription>Apakah Anda yakin ingin melakukan pemutihan nilai?</DialogDescription>
               </DialogHeader>
               <div className="space-y-4">
                  {/* Jumlah kelas */}
                  <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                     <div className="flex items-center justify-between gap-4">
                        <div>
                           <p className="text-sm font-medium text-muted-foreground">Jumlah Kelas yang Akan Diputihkan</p>

                           <p className="mt-1 text-sm text-muted-foreground">
                              Seluruh kelas yang dipilih akan diproses dalam tindakan ini.
                           </p>
                        </div>

                        <div className="text-right">
                           <p className="text-3xl font-bold text-destructive">{selectedKelas}</p>

                           <p className="text-sm font-medium text-destructive">Kelas</p>
                        </div>
                     </div>
                  </div>

                  {/* Konfirmasi */}
                  <div className="space-y-2">
                     <p className="font-semibold">Apakah Anda yakin ingin melakukan pemutihan nilai?</p>

                     <p className="text-sm leading-6 text-muted-foreground">
                        Tindakan ini akan menghapus status nilai yang telah diinput pada <strong>{selectedKelas} kelas</strong> yang
                        dipilih, sehingga nilai dapat diproses atau diperbarui kembali.
                     </p>

                     <p className="text-sm leading-6 text-muted-foreground">
                        <strong>Perhatian:</strong> Pemutihan hanya dapat dilakukan pada kelas yang belum dikunci dan masih aktif pada
                        periode akademik saat ini.
                     </p>
                  </div>

                  {/* Peringatan */}
                  <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                     <strong>Perhatian:</strong> Anda akan melakukan pemutihan nilai untuk <strong>{selectedKelas} kelas sekaligus</strong>.
                     Pastikan kelas yang dipilih sudah sesuai sebelum melanjutkan.
                  </div>
               </div>
               <DialogFooter>
                  <DialogClose asChild>
                     <Button variant="outline" onClick={() => setShowDiaload(false)}>
                        Batal
                     </Button>
                  </DialogClose>
                  <Button variant="destructive" onClick={handleSubmit} disabled={isPending}>
                     {isPending ? <Spinner /> : <Eraser />} Ya, Putihkan Nilai
                  </Button>
               </DialogFooter>
            </DialogContent>
         </Dialog>
      );
   },
});
