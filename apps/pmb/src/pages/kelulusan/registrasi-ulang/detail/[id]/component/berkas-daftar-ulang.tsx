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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { BerkasSyarat } from "@/pages/pendaftar/detail/[id]/component/berkas";
import { Skeleton } from "boneyard-js/react";
import { CircleAlert, CircleCheck, CircleDashed, CircleX, Clock, ExternalLink, Eye, FileText, Trash2, Upload } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { endpoint } from "../../../utils";
import { bukaBerkasDaftarUlang, hapusBerkasDaftarUlang, muatUlangBerkas, simpanBerkasDaftarUlang, type GalatBerkas } from "./berkas-api";

type StatusTampil = NonNullable<BerkasSyarat["status_tampil"]>;

const STATUS: Record<StatusTampil, { label: string; variant: "default" | "destructive" | "outline"; ikon: React.ReactNode }> = {
   VALID: { label: "Valid", variant: "default", ikon: <CircleCheck className="text-primary" /> },
   TIDAK_VALID: { label: "Tidak valid", variant: "destructive", ikon: <CircleX className="text-destructive" /> },
   MENUNGGU: { label: "Menunggu verifikasi", variant: "outline", ikon: <Clock className="text-muted-foreground" /> },
   BELUM_DIUNGGAH: { label: "Belum diunggah", variant: "outline", ikon: <CircleAlert className="text-destructive" /> },
};

const formatWaktu = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

type PropsBaris = { idPendaftar: string; syarat: BerkasSyarat };

/** Unggah/ganti berkas atau tautan satu syarat; tersimpan langsung valid atas nama admin. */
function UnggahDialog({ idPendaftar, syarat }: Readonly<PropsBaris>) {
   const [open, setOpen] = useState(false);
   const [file, setFile] = useState<File | null>(null);
   const [link, setLink] = useState("");
   const [galat, setGalat] = useState<string | null>(null);
   const [sibuk, setSibuk] = useState(false);
   const idIsian = useId();
   const tautan = syarat.syarat_seleksi.tipe_syarat === "link";
   const ganti = Boolean(syarat.berkas);

   const ubahOpen = (next: boolean) => {
      setOpen(next);
      if (next) {
         setFile(null);
         setLink(syarat.berkas?.link ?? "");
         setGalat(null);
      }
   };

   const kirim = async () => {
      if (tautan ? !link.trim() : !file) {
         setGalat(tautan ? "Isi tautan berkas." : "Pilih berkas yang akan diunggah.");
         return;
      }
      setSibuk(true);
      try {
         const res = await simpanBerkasDaftarUlang(idPendaftar, syarat.id, tautan ? link.trim() : (file as File));
         toast.success(res.message ?? "Berkas berhasil disimpan.");
         await muatUlangBerkas(idPendaftar);
         setOpen(false);
      } catch (error) {
         const g = error as GalatBerkas;
         const pesan = g.errors?.file ?? g.errors?.link;
         if (pesan) setGalat(pesan);
         else toast.error(g.message ?? "Berkas gagal disimpan.");
      } finally {
         setSibuk(false);
      }
   };

   return (
      <Dialog open={open} onOpenChange={ubahOpen}>
         <DialogTrigger asChild>
            <Button variant={ganti ? "outline" : "default"} size="sm">
               <Upload /> {ganti ? "Ganti" : "Unggah"}
            </Button>
         </DialogTrigger>
         <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle>{ganti ? "Ganti" : "Unggah"} {syarat.syarat_seleksi.nama}</DialogTitle>
               <DialogDescription>
                  {tautan ? "Isi tautan berkas." : "PDF, JPG, atau PNG, maksimal 5 MB."} Berkas yang diunggah panitia langsung berstatus valid.
                  {ganti && " Berkas lama akan diganti."}
               </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
               <Label htmlFor={idIsian}>{tautan ? "Tautan" : "Berkas"}</Label>
               {tautan ? (
                  <Input id={idIsian} type="url" placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} aria-invalid={Boolean(galat)} />
               ) : (
                  <Input
                     id={idIsian}
                     type="file"
                     accept="application/pdf,image/jpeg,image/png"
                     onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                     aria-invalid={Boolean(galat)}
                  />
               )}
               {galat ? <p className="text-sm text-destructive">{galat}</p> : null}
            </div>
            <DialogFooter>
               <Button variant="outline" onClick={() => setOpen(false)} disabled={sibuk}>
                  Batal
               </Button>
               <Button onClick={kirim} disabled={sibuk}>
                  {sibuk ? <Spinner /> : <Upload />} Simpan
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}

function HapusDialog({ idPendaftar, syarat }: Readonly<PropsBaris>) {
   const [sibuk, setSibuk] = useState(false);
   const hapus = async () => {
      setSibuk(true);
      try {
         const res = await hapusBerkasDaftarUlang(idPendaftar, syarat.id);
         toast.success(res.message ?? "Berkas berhasil dihapus.");
         await muatUlangBerkas(idPendaftar);
      } catch (error) {
         toast.error((error as GalatBerkas).message ?? "Berkas gagal dihapus.");
      } finally {
         setSibuk(false);
      }
   };

   return (
      <AlertDialog>
         <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" disabled={sibuk} aria-label={`Hapus berkas ${syarat.syarat_seleksi.nama}`}>
               {sibuk ? <Spinner /> : <Trash2 />} Hapus
            </Button>
         </AlertDialogTrigger>
         <AlertDialogContent>
            <AlertDialogHeader>
               <AlertDialogTitle>Hapus berkas {syarat.syarat_seleksi.nama}?</AlertDialogTitle>
               <AlertDialogDescription>Berkas dan riwayat verifikasinya dihapus permanen.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
               <AlertDialogCancel>Kembali</AlertDialogCancel>
               <AlertDialogAction variant="destructive" onClick={hapus}>
                  Hapus berkas
               </AlertDialogAction>
            </AlertDialogFooter>
         </AlertDialogContent>
      </AlertDialog>
   );
}

function BarisBerkas({ idPendaftar, syarat }: Readonly<PropsBaris>) {
   const { berkas, status_tampil, syarat_seleksi: s } = syarat;
   const [membuka, setMembuka] = useState(false);

   const lihat = async () => {
      setMembuka(true);
      try {
         await bukaBerkasDaftarUlang(idPendaftar, syarat.id);
      } catch (error) {
         toast.error(error instanceof Error ? error.message : "Berkas gagal dibuka.");
      } finally {
         setMembuka(false);
      }
   };

   return (
      <Item variant="outline">
         <ItemMedia variant="icon">{status_tampil ? STATUS[status_tampil].ikon : <CircleDashed className="text-muted-foreground" />}</ItemMedia>
         <ItemContent>
            <ItemTitle>
               {s.nama}
               <Badge variant={syarat.wajib === "IYA" ? "secondary" : "outline"}>{syarat.wajib === "IYA" ? "Wajib" : "Opsional"}</Badge>
               {status_tampil && <Badge variant={STATUS[status_tampil].variant}>{STATUS[status_tampil].label}</Badge>}
            </ItemTitle>
            <ItemDescription>
               {berkas
                  ? `${berkas.link ?? berkas.nama_berkas ?? "Berkas terunggah"}${berkas.diperbarui ? ` · ${formatWaktu.format(new Date(berkas.diperbarui))}` : ""}`
                  : "Belum diunggah"}
            </ItemDescription>
            {berkas?.catatan_verifikasi && <p className="text-sm">Catatan: {berkas.catatan_verifikasi}</p>}
            {berkas?.diverifikasi_oleh && berkas.diverifikasi_pada && (
               <p className="text-xs text-muted-foreground">
                  Diverifikasi oleh {berkas.diverifikasi_oleh} · {formatWaktu.format(new Date(berkas.diverifikasi_pada))}
               </p>
            )}
         </ItemContent>
         <ItemActions className="flex-wrap">
            {berkas?.link ? (
               <Button variant="outline" size="sm" asChild>
                  <a href={berkas.link} target="_blank" rel="noopener noreferrer">
                     <ExternalLink /> Buka tautan
                  </a>
               </Button>
            ) : null}
            {berkas && !berkas.link ? (
               <Button variant="outline" size="sm" disabled={membuka} onClick={lihat}>
                  {membuka ? <Spinner /> : <Eye />} Lihat
               </Button>
            ) : null}
            <UnggahDialog idPendaftar={idPendaftar} syarat={syarat} />
            {berkas ? <HapusDialog idPendaftar={idPendaftar} syarat={syarat} /> : null}
         </ItemActions>
      </Item>
   );
}

/** Syarat berkas jenis Daftar Ulang pada periode pendaftar; panitia bisa mengunggah, mengganti, dan menghapus berkasnya. */
export default function BerkasDaftarUlang({ id }: Readonly<{ id: string }>) {
   const { content, isLoading } = useGetQueryDetail<{ berkas: BerkasSyarat[] }>({ endpoint, id: `${id}/berkas` });
   const daftar = content?.berkas ?? [];
   const wajib = daftar.filter((d) => d.wajib === "IYA");
   const terisi = wajib.filter((d) => d.berkas).length;

   return (
      <Skeleton loading={isLoading} name="kelulusan_registrasi_ulang_berkas">
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Berkas Daftar Ulang</FieldLegend>
               <FieldDescription>
                  Syarat berkas daftar ulang yang ditetapkan untuk periode pendaftar. Berkas yang diunggah panitia langsung berstatus valid.
                  {wajib.length > 0 && ` Berkas wajib terunggah ${terisi} dari ${wajib.length}.`}
               </FieldDescription>
            </div>
            {daftar.length > 0 ? (
               <ItemGroup className="gap-2">
                  {daftar.map((d) => (
                     <BarisBerkas key={d.id} idPendaftar={id} syarat={d} />
                  ))}
               </ItemGroup>
            ) : (
               <p className="rounded-md border border-dashed px-4 py-3 text-sm text-muted-foreground">
                  <FileText className="mr-2 inline size-4 align-text-bottom" />
                  Periode pendaftaran ini tidak punya syarat berkas daftar ulang.
               </p>
            )}
         </FieldSet>
      </Skeleton>
   );
}
