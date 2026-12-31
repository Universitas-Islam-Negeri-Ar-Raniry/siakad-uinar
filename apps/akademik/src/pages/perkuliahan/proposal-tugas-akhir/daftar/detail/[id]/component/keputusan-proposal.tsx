import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Check, RefreshCw, X } from "lucide-react";
import { useState } from "react";
import { endpoint } from "../../../utils";

const daftarKeputusan = {
   AKTIF: {
      label: "Setujui",
      icon: Check,
      variant: "default",
      judul: "Setujui proposal ini?",
      keterangan: "Status menjadi Aktif dan mahasiswa tidak bisa mengubah proposalnya lagi.",
   },
   REVISI: {
      label: "Minta Revisi",
      icon: RefreshCw,
      variant: "outline",
      judul: "Minta revisi proposal?",
      keterangan: "Mahasiswa melihat catatan ini, lalu bisa memperbaiki dan mengirim ulang proposalnya.",
   },
   DITOLAK: {
      label: "Tolak",
      icon: X,
      variant: "destructive",
      judul: "Tolak proposal ini?",
      keterangan: "Mahasiswa melihat catatan ini dan bisa mengajukan proposal baru sebagai penggantinya.",
   },
} as const;

type Keputusan = keyof typeof daftarKeputusan;

type Props = {
   id: string;
   catatanSebelumnya?: string;
};

export default function KeputusanProposal({ id, catatanSebelumnya }: Readonly<Props>) {
   const [keputusan, setKeputusan] = useState<Keputusan>("AKTIF");
   const [open, setOpen] = useState(false);

   const form = useAppForm({
      defaultValues: { catatan: "" },
      onSubmit: ({ value }) => {
         onSubmit({ status: keputusan, catatan: value.catatan });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint: `${endpoint}/status`,
      redirect: false,
      refetchQuery: [[endpoint], [`${endpoint}/${id}`]],
      onSuccessCallback: () => setOpen(false),
   });

   const pilih = (value: Keputusan) => {
      form.reset();
      setKeputusan(value);
      setOpen(true);
   };

   const handleSubmit = async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   };

   const { judul, keterangan, label, variant } = daftarKeputusan[keputusan];

   return (
      <div className="mb-4 flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between">
         <div className="space-y-1">
            <p className="font-medium">Proposal menunggu keputusan</p>
            <p className="text-muted-foreground text-sm">Periksa isinya di tab Data Proposal sebelum memutuskan.</p>
            {catatanSebelumnya && <p className="text-sm whitespace-pre-line wrap-anywhere">Catatan sebelumnya: {catatanSebelumnya}</p>}
         </div>
         <div className="flex flex-wrap gap-2">
            {(Object.keys(daftarKeputusan) as Keputusan[]).map((key) => {
               const { icon: Icon, ...item } = daftarKeputusan[key];

               return (
                  <Button key={key} variant={item.variant} onClick={() => pilih(key)}>
                     <Icon /> {item.label}
                  </Button>
               );
            })}
         </div>
         <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="max-w-lg">
               <DialogHeader>
                  <DialogTitle>{judul}</DialogTitle>
                  <DialogDescription>{keterangan}</DialogDescription>
               </DialogHeader>
               <FieldSet>
                  <FieldGroup>
                     <form.AppField name="catatan">
                        {(field) => (
                           <field.TextArea
                              label={keputusan === "AKTIF" ? "Catatan (opsional)" : "Catatan untuk mahasiswa"}
                              error={getFieldError(field)}
                              required={keputusan !== "AKTIF"}
                           />
                        )}
                     </form.AppField>
                  </FieldGroup>
               </FieldSet>
               <DialogFooter>
                  <DialogClose asChild>
                     <Button variant="outline" disabled={isPending}>
                        Batal
                     </Button>
                  </DialogClose>
                  <Button variant={variant} disabled={isPending} onClick={handleSubmit}>
                     {isPending && <Spinner />} {label}
                  </Button>
               </DialogFooter>
            </DialogContent>
         </Dialog>
      </div>
   );
}
