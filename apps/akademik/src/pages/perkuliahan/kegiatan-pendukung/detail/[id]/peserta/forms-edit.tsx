import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormValuesDetail, endpoint } from "../../../utils";
import type { KegiatanPendukung } from "@/lib/types/kegiatan_pendukung";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { useEffect } from "react";
import { iya_bukan } from "@/lib/types/iya_bukan";
import { composeValidators, notInList } from "@/hooks/validation-schema";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { mapPesertaKegiatanPendukungToFormValues, type PesertaKegiatanPendukung } from "@/lib/types/peserta_kegiatan_pendukung";
import { Skeleton } from "boneyard-js/react";
import { Separator } from "@/components/ui/separator";

export const FormPesertaEdit = withForm({
   defaultValues: appFormValuesDetail,
   props: {
      content: {} as KegiatanPendukung,
      detailID: "" as string,
   },
   render: function Render({ form, detailID }) {
      const optionsKetua = useSelectOptions(
         Object.keys(iya_bukan).map((item) => ({
            value: item,
            label: enumToLabel(item).toUpperCase(),
         })),
         "value",
         "label",
      );

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PesertaKegiatanPendukung>({
         endpoint: `${endpoint}/peserta`,
         id: detailID,
      });

      useEffect(() => {
         if (isLoadingDetail || !contentDetail) return;
         form.reset(
            {
               ...appFormValuesDetail,
               ...mapPesertaKegiatanPendukungToFormValues({ ...contentDetail }),
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      return (
         <Skeleton loading={isLoadingDetail} name="perkuliahan_kegiatan_pendukung_detail_peserta_forms" className="mt-4">
            <Separator className="mt-4" />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField name="id_riwayat_pendidikan">
                        {(field) => (
                           <field.Combobox
                              col="5"
                              label="Mahasiswa"
                              error={getFieldError(field)}
                              options={[
                                 {
                                    value: String(contentDetail?.id_riwayat_pendidikan),
                                    label: joinNullable(
                                       contentDetail?.riwayat_pendidikan?.nim,
                                       contentDetail?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa,
                                    ),
                                 },
                              ]}
                              disabled={true}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="apakah_ketua"
                        validators={{
                           onChange: ({ value }) => composeValidators((val) => notInList(val, optionsKetua))(String(value)),
                        }}
                     >
                        {(field) => <field.Select col="2" label="Ketua" error={getFieldError(field)} options={optionsKetua} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
