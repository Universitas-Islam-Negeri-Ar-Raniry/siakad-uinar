import { DetailItem, DetailList } from "@/components/detail";
import {
   AlertDialog,
   AlertDialogAction,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { apiClient } from "@/hooks/apiClient";
import { queryClient } from "@/hooks/queryClient";
import { formatNumber, formatTanggalID } from "@/lib/utils";
import { BadgeCheck, Receipt, Undo2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { endpoint, tagihanFormulirEndpoint, type PendaftarDetail, type StatusTagihanFormulir } from "../../../utils";

const LABEL_STATUS: Record<StatusTagihanFormulir, string> = { BELUM: "Belum dibayar", LUNAS: "Lunas", KEDALUWARSA: "Kedaluwarsa" };
const VARIAN_STATUS: Record<StatusTagihanFormulir, "default" | "secondary" | "destructive"> = {
   BELUM: "secondary",
   LUNAS: "default",
   KEDALUWARSA: "destructive",
};

const pesanGagal = (error: unknown, cadangan: string) => (error as { message?: string } | null)?.message ?? cadangan;

/** Muat ulang detail dan daftar pendaftar sesudah status tagihan berubah. */
const muatUlang = () => queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0] ?? "").startsWith(endpoint) });

export default function TagihanFormulir({ content }: Readonly<{ content?: PendaftarDetail }>) {
   const [aksi, setAksi] = useState<"lunas" | "batal" | null>(null);
   const [sibuk, setSibuk] = useState(false);
   const tagihan = content?.tagihan_formulir ?? null;

   const kirim = async () => {
      if (!content?.id || !aksi) return;
      setSibuk(true);
      try {
         const res = await apiClient<{ message?: string }>(tagihanFormulirEndpoint(content.id), {
            method: aksi === "lunas" ? "PUT" : "DELETE",
            showToast: false,
         });
         toast.success(res.message ?? (aksi === "lunas" ? "Tagihan formulir ditandai lunas." : "Lunas formulir dibatalkan."));
         setAksi(null);
      } catch (err) {
         toast.error(pesanGagal(err, aksi === "lunas" ? "Gagal menandai lunas." : "Gagal membatalkan lunas."));
      } finally {
         setSibuk(false);
         await muatUlang();
      }
   };

   return (
      <FieldSet>
         <div className="space-y-1">
            <FieldLegend>Tagihan Formulir</FieldLegend>
            <FieldDescription>Pendaftar mandiri harus melunasi formulir sebelum dapat melanjutkan pendaftaran.</FieldDescription>
         </div>
         {tagihan ? (
            <div className="space-y-4">
               <DetailList>
                  <DetailItem label="Status" value={<Badge variant={VARIAN_STATUS[tagihan.status]}>{LABEL_STATUS[tagihan.status]}</Badge>} />
                  <DetailItem label="Nominal" value={`Rp ${formatNumber(tagihan.nominal)}`} />
                  <DetailItem label="Batas bayar" value={tagihan.batas_bayar ? formatTanggalID(tagihan.batas_bayar, "dd MMMM yyyy HH:mm") : "-"} />
                  <DetailItem label="Nomor tagihan" value={tagihan.nomor_tagihan ?? "-"} />
               </DetailList>
               <div className="flex gap-2">
                  {tagihan.status === "LUNAS" ? (
                     <Button variant="outline" size="sm" onClick={() => setAksi("batal")}>
                        <Undo2 /> Batalkan lunas
                     </Button>
                  ) : (
                     <Button size="sm" onClick={() => setAksi("lunas")}>
                        <BadgeCheck /> Tandai lunas
                     </Button>
                  )}
               </div>
            </div>
         ) : (
            <Empty className="border border-dashed">
               <EmptyHeader>
                  <EmptyMedia variant="icon">
                     <Receipt />
                  </EmptyMedia>
                  <EmptyTitle>Belum ada tagihan formulir</EmptyTitle>
                  <EmptyDescription>Tagihan dibuat saat pendaftar mandiri pada periode berbayar menyelesaikan biodata.</EmptyDescription>
               </EmptyHeader>
            </Empty>
         )}

         <AlertDialog open={aksi !== null} onOpenChange={(open) => !open && !sibuk && setAksi(null)}>
            <AlertDialogContent>
               <AlertDialogHeader>
                  <AlertDialogTitle>{aksi === "lunas" ? "Tandai tagihan formulir lunas?" : "Batalkan lunas formulir?"}</AlertDialogTitle>
                  <AlertDialogDescription>
                     {aksi === "lunas"
                        ? "Pendaftar dapat langsung melanjutkan pengisian data dan berkas."
                        : "Pendaftar kembali harus membayar formulir. Pembatalan ditolak bila pendaftar sudah finalisasi data."}
                  </AlertDialogDescription>
               </AlertDialogHeader>
               <AlertDialogFooter>
                  <AlertDialogCancel disabled={sibuk}>Tutup</AlertDialogCancel>
                  <AlertDialogAction
                     disabled={sibuk}
                     onClick={(event) => {
                        event.preventDefault();
                        void kirim();
                     }}
                  >
                     {sibuk ? <Spinner /> : aksi === "lunas" ? <BadgeCheck /> : <Undo2 />} {aksi === "lunas" ? "Tandai lunas" : "Batalkan lunas"}
                  </AlertDialogAction>
               </AlertDialogFooter>
            </AlertDialogContent>
         </AlertDialog>
      </FieldSet>
   );
}
