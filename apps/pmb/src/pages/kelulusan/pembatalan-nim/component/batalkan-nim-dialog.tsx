import {
   AlertDialog,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
   AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { ApiError } from "@/hooks/apiClient";
import { queryClient } from "@/hooks/queryClient";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { usePostMutation } from "@/hooks/use-post-mutation";
import { Skeleton } from "boneyard-js/react";
import { TriangleAlert, UserX } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { endpoint, ringkasDampak, type DampakPembatalan, type HasilPembatalan, type PembatalanNimRow } from "../utils";

type Body = { alasan: string; konfirmasi_nim: string };
type Galat = { alasan?: string; konfirmasi_nim?: string };
type GalatApi = { message?: string; errors?: Galat } | null;

const BATAS_ALASAN = 500;

/** Batalkan NIM pendaftar yang mengundurkan diri. Tidak bisa diurungkan, jadi admin mengetik ulang NIM sebagai konfirmasi. */
export default function BatalkanNimDialog({ row }: Readonly<{ row: PembatalanNimRow }>) {
   const [open, setOpen] = useState(false);
   const [alasan, setAlasan] = useState("");
   const [konfirmasi, setKonfirmasi] = useState("");
   const [galat, setGalat] = useState<Galat>({});
   const idAlasan = useId();
   const idKonfirmasi = useId();

   const dampak = useGetQueryDetail<DampakPembatalan>({
      endpoint,
      id: `${row.id}/dampak`,
      options: { enabled: open, retry: false, staleTime: 0, placeholderData: undefined },
   });
   const mutation = usePostMutation<Body>(`${endpoint}/${row.id}`);

   const ditolak = (dampak.error as ApiError | null)?.message ?? null;
   const siap = open && !dampak.isLoading && !ditolak && Boolean(dampak.content.nim);
   const cocok = konfirmasi.trim() === row.nim;
   const bisaKirim = siap && alasan.trim().length > 0 && cocok && !mutation.isPending;

   const ubahOpen = (next: boolean) => {
      setOpen(next);
      if (next) {
         setAlasan("");
         setKonfirmasi("");
         setGalat({});
      }
   };

   const kirim = () => {
      mutation.mutate(
         { alasan: alasan.trim(), konfirmasi_nim: konfirmasi.trim() },
         {
            onSuccess: (res: { message?: string; data: HasilPembatalan }) => {
               toast.success(res.message ?? `NIM ${res.data.nim} dibatalkan.`);
               queryClient.invalidateQueries({ queryKey: [endpoint], exact: false });
               setOpen(false);
            },
            onError: (error) => {
               const g = error as GalatApi;
               if (g?.errors?.alasan || g?.errors?.konfirmasi_nim) setGalat(g.errors);
               else toast.error(g?.message ?? "Pembatalan NIM gagal. Coba lagi.");
            },
         },
      );
   };

   return (
      <AlertDialog open={open} onOpenChange={ubahOpen}>
         <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm">
               <UserX aria-hidden="true" />
               Batalkan NIM
            </Button>
         </AlertDialogTrigger>
         <AlertDialogContent className="sm:max-w-lg">
            <AlertDialogHeader>
               <AlertDialogTitle>Batalkan NIM {row.nama_mahasiswa}?</AlertDialogTitle>
               <AlertDialogDescription>
                  Pengunduran diri tidak dapat diurungkan. NIM yang dibatalkan tidak akan diterbitkan lagi.
               </AlertDialogDescription>
            </AlertDialogHeader>

            <Skeleton loading={open && dampak.isLoading} name="kelulusan_pembatalan_nim_dampak">
               {ditolak ? (
                  <div className="flex gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm" role="alert">
                     <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                     <p>{ditolak}</p>
                  </div>
               ) : (
                  <div className="space-y-4">
                     {siap ? (
                        <div className="space-y-2">
                           <p className="text-sm font-medium">Yang akan terjadi</p>
                           <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                              {ringkasDampak(dampak.content).map((baris) => (
                                 <li key={baris}>{baris}</li>
                              ))}
                           </ul>
                           {dampak.content.sudah_mahasiswa ? (
                              <p className="flex items-center gap-2 text-sm font-medium text-destructive" role="alert">
                                 <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
                                 Data SIAKAD yang dihapus tidak dapat dikembalikan.
                              </p>
                           ) : null}
                        </div>
                     ) : null}

                     <div className="space-y-2">
                        <Label htmlFor={idAlasan}>Alasan pembatalan</Label>
                        <Textarea
                           id={idAlasan}
                           value={alasan}
                           maxLength={BATAS_ALASAN}
                           placeholder="Mis. mengundurkan diri, surat pernyataan tanggal ..."
                           aria-invalid={galat.alasan ? true : undefined}
                           aria-describedby={galat.alasan ? `${idAlasan}-galat` : undefined}
                           onChange={(e) => {
                              setAlasan(e.target.value);
                              setGalat((prev) => ({ ...prev, alasan: undefined }));
                           }}
                        />
                        {galat.alasan ? (
                           <p id={`${idAlasan}-galat`} className="text-sm text-destructive">
                              {galat.alasan}
                           </p>
                        ) : null}
                     </div>

                     <div className="space-y-2">
                        <Label htmlFor={idKonfirmasi}>
                           Ketik NIM <span className="font-mono">{row.nim}</span> untuk konfirmasi
                        </Label>
                        <Input
                           id={idKonfirmasi}
                           value={konfirmasi}
                           autoComplete="off"
                           className="font-mono tabular-nums"
                           aria-invalid={galat.konfirmasi_nim ? true : undefined}
                           aria-describedby={galat.konfirmasi_nim ? `${idKonfirmasi}-galat` : undefined}
                           onChange={(e) => {
                              setKonfirmasi(e.target.value);
                              setGalat((prev) => ({ ...prev, konfirmasi_nim: undefined }));
                           }}
                        />
                        {galat.konfirmasi_nim ? (
                           <p id={`${idKonfirmasi}-galat`} className="text-sm text-destructive">
                              {galat.konfirmasi_nim}
                           </p>
                        ) : null}
                     </div>
                  </div>
               )}
            </Skeleton>

            <AlertDialogFooter>
               <AlertDialogCancel>Kembali</AlertDialogCancel>
               <Button variant="destructive" onClick={kirim} disabled={!bisaKirim}>
                  {mutation.isPending ? <Spinner /> : null}
                  Batalkan NIM
               </Button>
            </AlertDialogFooter>
         </AlertDialogContent>
      </AlertDialog>
   );
}
