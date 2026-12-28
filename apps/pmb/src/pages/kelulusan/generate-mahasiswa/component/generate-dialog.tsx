import Combobox from "@/components/forms/combobox";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePostMutation } from "@/hooks/use-post-mutation";
import { queryClient } from "@/hooks/queryClient";
import { formatNumber } from "@/lib/utils";
import { TriangleAlert, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
   endpoint,
   opsiTahunKurikulum,
   pesanHasilGenerate,
   ringkasanEndpoint,
   type FormOptions,
   type HasilGenerate,
   type Params,
} from "../utils";

type Props = {
   params: Params;
   opsi: FormOptions | undefined;
   /** Tanpa daftar: semua pendaftar yang siap pada cakupan. */
   idPendaftar?: string[];
   jumlah: number;
   disabled: boolean;
   label: string;
   variant?: "default" | "outline";
};

type Body = { id_periode_pendaftaran: string; id_program_studi: string; id_tahun_kurikulum: string; id_pendaftar?: string[] };

const pesanGagal = (error: unknown) => (error as { message?: string } | null)?.message ?? "Generate mahasiswa gagal. Coba lagi.";

export default function GenerateDialog({ params, opsi, idPendaftar, jumlah, disabled, label, variant = "default" }: Readonly<Props>) {
   const [open, setOpen] = useState(false);
   const [tahun, setTahun] = useState("");
   const [gagal, setGagal] = useState<HasilGenerate["gagal"]>([]);
   const mutation = usePostMutation<Body>(endpoint);

   const opsiTahun = opsi ? opsiTahunKurikulum(opsi, params.id_program_studi) : [];
   const tanpaKurikulum = opsi !== undefined && opsiTahun.length === 0;

   const ubahOpen = (next: boolean) => {
      setOpen(next);
      if (next) {
         setGagal([]);
         setTahun("");
      }
   };

   const kirim = () =>
      mutation.mutate(
         {
            id_periode_pendaftaran: params.id_periode_pendaftaran,
            id_program_studi: params.id_program_studi,
            id_tahun_kurikulum: tahun,
            ...(idPendaftar ? { id_pendaftar: idPendaftar } : {}),
         },
         {
            onSuccess: (res: { data: HasilGenerate }) => {
               toast.success(pesanHasilGenerate(res.data));
               queryClient.invalidateQueries({ queryKey: [ringkasanEndpoint], exact: false });
               if (res.data.gagal.length > 0) setGagal(res.data.gagal);
               else setOpen(false);
            },
            onError: (error) => toast.error(pesanGagal(error)),
         },
      );

   return (
      <Dialog open={open} onOpenChange={ubahOpen}>
         <DialogTrigger asChild>
            <Button variant={variant} disabled={disabled}>
               <UserPlus aria-hidden="true" />
               {label}
            </Button>
         </DialogTrigger>
         <DialogContent className="sm:max-w-lg">
            <DialogHeader>
               <DialogTitle>Generate Mahasiswa</DialogTitle>
               <DialogDescription>
                  {formatNumber(jumlah)} pendaftar akan disalin ke data mahasiswa SIAKAD dengan NIM dari daftar ulang. Biodata mahasiswa
                  yang NIK-nya sudah terdaftar dipakai ulang.
               </DialogDescription>
            </DialogHeader>

            {tanpaKurikulum ? (
               <div className="flex gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>Program studi ini belum memiliki kurikulum. Tambahkan kurikulum di SIAKAD akademik terlebih dahulu.</span>
               </div>
            ) : (
               <div className="row">
                  <Combobox
                     col="12"
                     label="Tahun kurikulum"
                     placeholder="Pilih tahun kurikulum"
                     options={opsiTahun}
                     value={tahun}
                     onChange={setTahun}
                  />
               </div>
            )}

            {gagal.length > 0 ? (
               <div className="space-y-2">
                  <p className="text-sm font-medium">{formatNumber(gagal.length)} pendaftar tidak diproses</p>
                  <div className="max-h-60 overflow-auto rounded-lg border">
                     <Table>
                        <TableHeader>
                           <TableRow>
                              <TableHead className="w-36">Kode</TableHead>
                              <TableHead>Alasan</TableHead>
                           </TableRow>
                        </TableHeader>
                        <TableBody>
                           {gagal.map((g) => (
                              <TableRow key={g.kode}>
                                 <TableCell className="font-mono">{g.kode}</TableCell>
                                 <TableCell className="whitespace-normal">{g.pesan}</TableCell>
                              </TableRow>
                           ))}
                        </TableBody>
                     </Table>
                  </div>
               </div>
            ) : null}

            <DialogFooter>
               <Button variant="outline" onClick={() => setOpen(false)}>
                  {gagal.length > 0 ? "Tutup" : "Batal"}
               </Button>
               <Button onClick={kirim} disabled={!tahun || tanpaKurikulum || mutation.isPending}>
                  {mutation.isPending ? <Spinner /> : null}
                  Generate
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
