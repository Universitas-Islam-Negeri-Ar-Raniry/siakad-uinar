import CardForms from "@/components/card-forms";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, maxLength, required } from "@/hooks/validation-schema";
import { decode } from "html-entities";
import { ChevronLeft } from "lucide-react";
import { useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { Halaman } from "../../component/halaman";
import { defaultValues, endpoint, type DaftarProposal } from "../utils";

const wajib = (max: number) => composeValidators(required, (value) => maxLength(value, max));
const opsional = (max: number) => composeValidators((value) => maxLength(value, max));

export default function Index() {
   const { content, isLoading, error, refetch } = useGetQueryDetail<DaftarProposal>({ endpoint, forceEnable: true });
   const { proposal, pengajuan } = content;

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit(value);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (!proposal) return;

      form.reset(
         {
            topik: proposal.topik,
            topik_en: proposal.topik_en ?? "",
            judul: proposal.judul,
            judul_en: proposal.judul_en ?? "",
            abstrak: decode(proposal.abstrak ?? ""),
         },
         { keepDefaultValues: true },
      );
   }, [form, proposal]);

   if (!pengajuan?.boleh) {
      return (
         <Halaman
            title="Pengajuan Proposal"
            description="Ajukan topik, judul, dan abstrak proposal tugas akhir Anda."
            isLoading={isLoading}
            error={error}
            onRetry={() => void refetch()}
            kosong
            judulKosong="Belum bisa mengajukan proposal"
            keteranganKosong={pengajuan?.alasan ?? ""}
            aksi={
               <Button variant="outline" asChild>
                  <Link to={endpoint}>
                     <ChevronLeft /> Kembali
                  </Link>
               </Button>
            }
         >
            {null}
         </Halaman>
      );
   }

   return (
      <CardForms title="Pengajuan Proposal" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <p className="text-muted-foreground text-sm">
                  Setelah disimpan, proposal langsung dikirim ke program studi dan tidak bisa diubah sampai ada keputusan.
               </p>
               <div className="row">
                  <form.AppField name="topik" validators={{ onChange: wajib(255) }}>
                     {(field) => <field.Input col="6" label="Topik" error={getFieldError(field)} required />}
                  </form.AppField>
                  <form.AppField name="topik_en" validators={{ onChange: opsional(255) }}>
                     {(field) => <field.Input col="6" label="Topik (Inggris)" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="judul" validators={{ onChange: wajib(500) }}>
                     {(field) => <field.Input col="6" label="Judul" error={getFieldError(field)} required />}
                  </form.AppField>
                  <form.AppField name="judul_en" validators={{ onChange: opsional(500) }}>
                     {(field) => <field.Input col="6" label="Judul (Inggris)" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="abstrak" validators={{ onChange: composeValidators(required) }}>
                     {(field) => <field.TinymceEditor label="Abstrak" error={getFieldError(field)} height={300} required />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
