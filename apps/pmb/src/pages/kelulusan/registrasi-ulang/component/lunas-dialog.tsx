import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { queryClient } from "@/hooks/queryClient";
import { usePutMutation } from "@/hooks/use-put-mutation";
import { formatNumber } from "@/lib/utils";
import { BadgeCheck } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { endpoint, pesanHasilLunas, ringkasanEndpoint, type HasilLunas } from "../utils";

type Props = {
   idPendaftar: string[];
   disabled: boolean;
   label: string;
   variant?: "default" | "outline";
   size?: "default" | "sm";
   /** Dipanggil saat dialog ditutup setelah permintaan berhasil, mis. untuk mengosongkan pilihan baris. */
   onBerhasil?: () => void;
};

type Body = { id_pendaftar: string[]; catatan_pembayaran: string };
type GalatApi = { message?: string; errors?: { catatan_pembayaran?: string } } | null;

const BATAS_CATATAN = 500;

export default function LunasDialog({ idPendaftar, disabled, label, variant = "default", size = "default", onBerhasil }: Readonly<Props>) {
   const [open, setOpen] = useState(false);
   const [catatan, setCatatan] = useState("");
   const [galatCatatan, setGalatCatatan] = useState<string | null>(null);
   const [gagal, setGagal] = useState<HasilLunas["gagal"]>([]);
   const mutation = usePutMutation<Body>(`${endpoint}/lunas`);
   const idCatatan = useId();

   const [berhasil, setBerhasil] = useState(false);

   const ubahOpen = (next: boolean) => {
      setOpen(next);
      if (next) {
         setCatatan("");
         setGalatCatatan(null);
         setGagal([]);
         setBerhasil(false);
      } else if (berhasil) {
         onBerhasil?.();
      }
   };

   const kirim = () => {
      if (!catatan.trim()) {
         setGalatCatatan("Catatan pembayaran wajib diisi.");
         return;
      }
      mutation.mutate(
         { id_pendaftar: idPendaftar, catatan_pembayaran: catatan.trim() },
         {
            onSuccess: (res: { message?: string; data: HasilLunas }) => {
               toast.success(pesanHasilLunas(res.data, res.message));
               queryClient.invalidateQueries({ queryKey: [endpoint], exact: false });
               queryClient.invalidateQueries({ queryKey: [ringkasanEndpoint], exact: false });
               setBerhasil(true);
               if (res.data.gagal.length > 0) setGagal(res.data.gagal);
               else {
                  setOpen(false);
                  onBerhasil?.();
               }
            },
            onError: (error) => {
               const galat = error as GalatApi;
               if (galat?.errors?.catatan_pembayaran) setGalatCatatan(galat.errors.catatan_pembayaran);
               else toast.error(galat?.message ?? "Tandai lunas gagal. Coba lagi.");
            },
         },
      );
   };

   return (
      <Dialog open={open} onOpenChange={ubahOpen}>
         <DialogTrigger asChild>
            <Button variant={variant} size={size} disabled={disabled}>
               <BadgeCheck aria-hidden="true" />
               {label}
            </Button>
         </DialogTrigger>
         <DialogContent className="sm:max-w-lg">
            <DialogHeader>
               <DialogTitle>Tandai Lunas</DialogTitle>
               <DialogDescription>
                  {formatNumber(idPendaftar.length)} pendaftar akan ditandai lunas dan NIM langsung terbit. Tindakan ini tidak dapat dibatalkan.
                  Pendaftar yang belum konfirmasi, sudah lunas, atau nonaktif dilewati.
               </DialogDescription>
            </DialogHeader>

            {gagal.length > 0 ? null : (
               <div className="space-y-2">
                  <Label htmlFor={idCatatan}>Catatan pembayaran</Label>
                  <Textarea
                     id={idCatatan}
                     value={catatan}
                     maxLength={BATAS_CATATAN}
                     placeholder="Mis. nomor bukti transfer"
                     aria-invalid={galatCatatan ? true : undefined}
                     aria-describedby={galatCatatan ? `${idCatatan}-galat` : undefined}
                     onChange={(e) => {
                        setCatatan(e.target.value);
                        setGalatCatatan(null);
                     }}
                  />
                  {galatCatatan ? (
                     <p id={`${idCatatan}-galat`} className="text-sm text-destructive">
                        {galatCatatan}
                     </p>
                  ) : null}
               </div>
            )}

            {gagal.length > 0 ? (
               <div className="space-y-2">
                  <p className="text-sm font-medium">{formatNumber(gagal.length)} pendaftar tidak diproses</p>
                  <div className="max-h-60 overflow-auto rounded-lg border">
                     <Table>
                        <TableHeader>
                           <TableRow>
                              <TableHead className="w-40">Kode</TableHead>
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
               <Button variant="outline" onClick={() => ubahOpen(false)}>
                  {gagal.length > 0 ? "Tutup" : "Batal"}
               </Button>
               {gagal.length > 0 ? null : (
                  <Button onClick={kirim} disabled={mutation.isPending}>
                     {mutation.isPending ? <Spinner /> : null}
                     Tandai lunas
                  </Button>
               )}
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
