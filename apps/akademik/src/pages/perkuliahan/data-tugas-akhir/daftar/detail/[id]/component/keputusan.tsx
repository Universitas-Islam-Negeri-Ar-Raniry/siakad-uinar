import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { Spinner } from "@/components/ui/spinner";
import { applyServerErrors } from "@/hooks/apply-server-errors";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { queryClient } from "@/hooks/queryClient";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { usePutMutation } from "@/hooks/use-put-mutation";
import type { IyaTidak } from "@/lib/types/iya_tidak";
import { Check, Undo2, X } from "lucide-react";
import { statusPeriksa, type KeputusanDilihat } from "../../../syarat";

const daftarKeputusan = {
   SETUJU: {
      label: "Setujui",
      icon: Check,
      variant: "default",
      keterangan: "Mahasiswa tidak bisa mengubahnya lagi selama keputusan ini berlaku.",
   },
   TOLAK: {
      label: "Tolak",
      icon: X,
      variant: "destructive",
      keterangan: "Mahasiswa melihat catatan ini sebagai alasan penolakan.",
   },
   BATAL: {
      label: "Batalkan Keputusan",
      icon: Undo2,
      variant: "default",
      keterangan: "Statusnya kembali menunggu diperiksa dan catatannya dihapus.",
   },
} as const;

type Keputusan = keyof typeof daftarKeputusan;

export type TujuanKeputusan = {
   keputusan: Keputusan;
   /** Nama syarat atau topik bimbingan yang diputuskan. */
   nama: string;
   url: string;
   /** Keputusan yang sedang tampil; server menolak bila pemeriksa lain sudah mengubahnya. */
   sebelumnya: KeputusanDilihat;
   payload?: Record<string, string>;
   /** Kunci query yang dimuat ulang; daftar dan detail punya kunci berbeda. */
   refetch: string[];
};

type TombolProps = {
   nilai?: IyaTidak;
   catatan?: string;
   onPilih: (keputusan: Keputusan) => void;
};

export function TombolKeputusan({ nilai, catatan, onPilih }: Readonly<TombolProps>) {
   const pilihan: Keputusan[] = statusPeriksa(nilai, catatan) === "MENUNGGU" ? ["SETUJU", "TOLAK"] : ["BATAL"];

   return (
      <ButtonGroup className="mx-auto">
         {pilihan.map((key) => {
            const { icon: Icon, label } = daftarKeputusan[key];

            return (
               <Button key={key} className="h-6" variant="outline" aria-label={label} title={label} onClick={() => onPilih(key)}>
                  <Icon />
               </Button>
            );
         })}
      </ButtonGroup>
   );
}

type DialogProps = {
   tujuan: TujuanKeputusan;
   onClose: () => void;
};

type KesalahanServer = { success?: boolean; message?: string; errors?: Record<string, string> };

/** Dipasang di luar tabel: isi sel dibuat ulang setiap data dimuat, sehingga catatan yang sedang diketik akan hilang. */
export function DialogKeputusan({ tujuan, onClose }: Readonly<DialogProps>) {
   const { mutate, isPending } = usePutMutation<Record<string, unknown>>(tujuan.url);

   const selesai = () => {
      tujuan.refetch.forEach((item) => void queryClient.invalidateQueries({ queryKey: [item] }));
      onClose();
   };

   const form = useAppForm({
      defaultValues: { catatan: "" },
      onSubmit: ({ value }) => {
         mutate(
            { ...tujuan.payload, sebelumnya: tujuan.sebelumnya, keputusan: tujuan.keputusan, catatan: value.catatan },
            {
               onSuccess: () => {
                  gooeyToast.success("Hasil pemeriksaan berhasil disimpan.");
                  selesai();
               },
               onError: (error) => {
                  const { success, message, errors } = error as KesalahanServer;

                  if (errors) {
                     applyServerErrors(form, errors);
                     return;
                  }

                  // Ditolak server berarti data di layar sudah usang. Gangguan lain tidak menutup dialog agar catatan bisa dikirim ulang.
                  const usang = success === false;

                  gooeyToast.error((usang && message) || "Gagal menyimpan hasil pemeriksaan. Coba lagi.");
                  if (usang) selesai();
               },
            },
         );
      },
   });

   const handleSubmit = async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   };

   const { label, keterangan, variant } = daftarKeputusan[tujuan.keputusan];

   return (
      <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
         <DialogContent className="max-w-lg">
            <DialogHeader>
               <DialogTitle>
                  {label}: {tujuan.nama}
               </DialogTitle>
               <DialogDescription>{keterangan}</DialogDescription>
            </DialogHeader>
            {tujuan.keputusan === "TOLAK" && (
               <FieldSet>
                  <FieldGroup>
                     <form.AppField name="catatan">
                        {(field) => <field.TextArea label="Catatan untuk mahasiswa" error={getFieldError(field)} required />}
                     </form.AppField>
                  </FieldGroup>
               </FieldSet>
            )}
            <DialogFooter>
               <DialogClose asChild>
                  <Button variant="outline" disabled={isPending}>
                     Tutup
                  </Button>
               </DialogClose>
               <Button variant={variant} disabled={isPending} onClick={handleSubmit}>
                  {isPending && <Spinner />} {label}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
