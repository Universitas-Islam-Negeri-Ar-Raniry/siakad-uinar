import { withForm } from "@/hooks/form";
import { appFormValues, endpoint } from "../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { composeValidators, required } from "@/hooks/validation-schema";
import { getFieldError } from "@/hooks/get-field-error";
import { mapMatakuliahRpsToFormValues, type MatakuliahRps } from "@/lib/types/matakuliah_rps";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Matakuliah } from "@/lib/types/matakuliah";
import { useEffect } from "react";
import { decode } from "html-entities";
import { Skeleton } from "boneyard-js/react";

export const FormsDetailRPS = withForm({
   defaultValues: appFormValues(),
   props: {
      content: {} as Matakuliah & { periode_aktif: number },
   },
   render: function Render({ form, content }) {
      const { content: contentEdit, isLoading: isLoadingEdit } = useGetQueryDetail<MatakuliahRps>({
         endpoint,
         id: "detail-rps",
         params: {
            id_tahun_kurikulum: String(content.id_tahun_kurikulum),
            id_periode: String(content.periode_aktif),
            id_matakuliah: String(content.id),
         },
      });

      useEffect(() => {
         if (isLoadingEdit || !contentEdit) return;

         form.reset(
            {
               ...appFormValues(),
               ...mapMatakuliahRpsToFormValues(contentEdit),
               id_tahun_kurikulum: String(content.id_tahun_kurikulum),
               id_matakuliah: String(content.id),
               id_periode: String(content.periode_aktif),
               deskripsi: decode(contentEdit.deskripsi),
               deskripsi_en: decode(contentEdit.deskripsi_en),
               tujuan: decode(contentEdit.tujuan),
               materi: decode(contentEdit.materi),
               pustaka_utama: decode(contentEdit.pustaka_utama),
               pustaka_pendukung: decode(contentEdit.pustaka_pendukung),
               media_perangkat_lunak: decode(contentEdit.media_perangkat_lunak),
               media_perangkat_keras: decode(contentEdit.media_perangkat_keras),
            },
            {
               keepDefaultValues: true,
            },
         );
         return () => {};
      }, [content.id, content.id_tahun_kurikulum, content.periode_aktif, contentEdit, form, isLoadingEdit]);

      return (
         <Skeleton loading={isLoadingEdit} className="mt-4" name="perkuliahan_kurikulum_matakuliah_detail_form_detail_rps">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="tanggal_penyusunan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.DatePicker col="2" label="Tanggal Penyusunan" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="deskripsi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.TinymceEditor height={300} col="6" label="Deskripsi Mata Kuliah" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="deskripsi_en">
                        {(field) => (
                           <field.TinymceEditor height={300} col="6" label="Deskripsi Mata Kuliah (EN)" error={getFieldError(field)} />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="tujuan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.TinymceEditor height={300} col="6" label="Tujuan Mata Kuliah" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="materi">
                        {(field) => <field.TinymceEditor height={300} col="6" label="Materi Pembelajaran" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="pustaka_utama">
                        {(field) => <field.TinymceEditor height={300} col="6" label="Pustaka Utama" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="pustaka_pendukung">
                        {(field) => <field.TinymceEditor height={300} col="6" label="Pustaka Pendukung" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="media_perangkat_lunak">
                        {(field) => <field.TinymceEditor height={300} col="6" label="Media Perangkat Lunak" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="media_perangkat_keras">
                        {(field) => <field.TinymceEditor height={300} col="6" label="Media Perangkat Keras" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
