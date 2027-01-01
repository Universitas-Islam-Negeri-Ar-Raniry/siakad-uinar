import { withForm } from "@/hooks/form";
import { appFormsValues, endpoint, type ContentOptions } from "../../../../utils";
import { bimbinganDilihat } from "../../../../syarat";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { mapKonsultasiBimbinganTaToFormValues, type KonsultasiBimbinganTa } from "@/lib/types/konsultasi_bimbingan_ta";
import { decode } from "html-entities";
import { useEffect } from "react";
import { Skeleton } from "boneyard-js/react";
import { Separator } from "@/components/ui/separator";

export const FormsEditBimbingan = withForm({
   defaultValues: appFormsValues,
   props: {
      id_tugas_akhir: "" as string,
      detailID: "" as string,
   },
   render: function Render({ form, id_tugas_akhir, detailID }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
         endpoint: `${endpoint}/bimbingan`,
         id: "options-forms",
         params: { id_tugas_akhir },
      });

      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({
            value: item,
            label: enumToLabel(item).toUpperCase(),
         })),
         "value",
         "label",
      );
      const optionsPembimbing = useSelectOptions(contentOptions?.dosen_pembimbing_ta ?? [], "id", "nip.nama");

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<KonsultasiBimbinganTa>({
         endpoint: `${endpoint}/bimbingan`,
         id: detailID,
      });

      useEffect(() => {
         if (isLoadingDetail || !contentDetail) return;
         form.reset(
            {
               ...appFormsValues,
               ...mapKonsultasiBimbinganTaToFormValues(contentDetail),
               // Tersimpan ter-encode; tanpa decode, teksnya ter-encode dua kali saat disimpan lagi.
               topik: decode(contentDetail.topik),
               deskripsi: decode(contentDetail.deskripsi ?? ""),
               link_pendukung: decode(contentDetail.link_pendukung ?? ""),
               sebelumnya: bimbinganDilihat(contentDetail),
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      return (
         <Skeleton
            loading={isLoadingOptions || isLoadingDetail}
            name="perkuliahan_data_tugas_akhir_daftar_detail_component_bimbingan_forms"
         >
            <Separator className="mt-4" />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField name="tanggal_bimbingan">
                        {(field) => <field.DatePicker label="Tanggal Bimbingan" col="2" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="topik">
                        {(field) => <field.Input label="Topik Bimbingan" col="6" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="id_dosen_pembimbing_ta">
                        {(field) => (
                           <field.Select label="Dosen Pembimbing" col="4" error={getFieldError(field)} options={optionsPembimbing} />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="deskripsi">
                        {(field) => <field.TextArea label="Deskripsi Bimbingan" error={getFieldError(field)} className="h-30" />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="link_pendukung">
                        {(field) => <field.Input col="6" label="Link Pendukung" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="file_lampiran">
                        {(field) => <field.Input type="file" col="4" label="File Lampiran" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="disetujui"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                        }}
                     >
                        {(field) => <field.Select label="Disetujui" col="2" error={getFieldError(field)} options={optionsIyaTidak} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
