import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormValuesDetail, endpoint, type ContentOptionsRincianKegiatan } from "../../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useEffect } from "react";
import { mapRincianKegiatanPendukungToFormValues, type RincianKegiatanPendukung } from "@/lib/types/rincian_kegiatan_pendukung";
import { decode } from "html-entities";
import { Skeleton } from "boneyard-js/react";
import { Separator } from "@/components/ui/separator";

export const FormRincianKegiatanEdit = withForm({
   defaultValues: appFormValuesDetail,
   props: {
      id_kegiatan_pendukung: "" as string,
      detailID: "" as string,
   },
   render: function Render({ form, id_kegiatan_pendukung, detailID }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsRincianKegiatan>({
         endpoint: `${endpoint}/rincian-kegiatan`,
         id: "options-forms",
         params: { id_kegiatan_pendukung },
      });

      const optionsPembimbing = useSelectOptions(
         contentOptions?.pembimbing_kegiatan_pendukung?.map((item) => ({
            ...item,
            label: joinNullable(item.nip_pembimbing, item.nama_pembimbing),
         })) ?? [],
         "id",
         "label",
      );

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<RincianKegiatanPendukung>({
         endpoint: `${endpoint}/rincian-kegiatan`,
         id: detailID,
      });

      useEffect(() => {
         if (isLoadingDetail || !contentDetail) return;
         form.reset(
            {
               ...appFormValuesDetail,
               ...mapRincianKegiatanPendukungToFormValues({ ...contentDetail }),
               deskripsi: decode(contentDetail?.deskripsi) ?? "",
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      return (
         <Skeleton
            loading={isLoadingOptions || isLoadingDetail}
            className="mt-4"
            name="perkuliahan_kegiatan_pendukung_detail_rincian_kegiatan_forms"
         >
            <Separator className="mt-4" />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="tanggal_kegiatan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.DatePicker col="2" label="Tanggal Kegiatan" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="id_pembimbing_kegiatan_pendukung"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPembimbing))(String(value)),
                        }}
                     >
                        {(field) => <field.Select col="4" label="Pembimbing" error={getFieldError(field)} options={optionsPembimbing} />}
                     </form.AppField>
                     <form.AppField
                        name="topik"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="6" label="Topik" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="deskripsi">{(field) => <field.TinymceEditor label="Deskripsi Kegiatan" />}</form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="link_pendukung">
                        {(field) => <field.Input col="6" label="Link Pendukung" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="lampiran_pendukung">
                        {(field) => <field.Input col="6" label="Link Lampiran Pendukung" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
