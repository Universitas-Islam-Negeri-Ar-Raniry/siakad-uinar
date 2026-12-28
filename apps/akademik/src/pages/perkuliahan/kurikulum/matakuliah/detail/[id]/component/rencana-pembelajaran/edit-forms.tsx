import { withForm } from "@/hooks/form";
import { appFormValues, endpoint } from "../../utils";
import type { Matakuliah } from "@/lib/types/matakuliah";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { getFieldError } from "@/hooks/get-field-error";
import type { JenisPertemuan } from "@/lib/types/jenis_pertemuan";
import type { PemetaanCpmk } from "@/lib/types/pemetaan_cpmk";
import { useSelectOptions } from "@/lib/utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useEffect } from "react";
import { mapRencanaPembelajaranToFormValues, type RencanaPembelajaran } from "@/lib/types/rencana_pembelajaran";
import { decode } from "html-entities";
import { Skeleton } from "boneyard-js/react";

export const EditFormsRencanaPembelajaran = withForm({
   defaultValues: appFormValues(),
   props: {
      content: {} as Matakuliah & { periode_aktif: number },
      IDEdit: "" as string,
   },
   render: function Render({ form, content, IDEdit }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
         jenis_pertemuan: JenisPertemuan[];
         pemetaan_cpmk: PemetaanCpmk[];
         sesi: number;
      }>({
         endpoint: `${endpoint}/rencana-pembelajaran`,
         id: "options",
         params: {
            id_matakuliah: String(content.id),
            id_tahun_kurikulum: String(content.id_tahun_kurikulum),
            id_program_studi: String(content.id_program_studi),
         },
      });

      const optionsJenisPertemuan = useSelectOptions(contentOptions?.jenis_pertemuan, "id", "nama");
      const optionsCPMK = useSelectOptions(contentOptions?.pemetaan_cpmk, "id", "kode", { tooltip: "deskripsi" });

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<RencanaPembelajaran>({
         endpoint: `${endpoint}/rencana-pembelajaran`,
         id: IDEdit,
      });

      useEffect(() => {
         if (isLoadingDetail || !contentDetail) return;

         const { mapping_cpmk_pembelajaran, ...rencanaPembelajaran } = contentDetail;

         form.reset(
            {
               ...appFormValues(),
               ...mapRencanaPembelajaranToFormValues(rencanaPembelajaran),
               materi: decode(rencanaPembelajaran.materi),
               materi_en: decode(rencanaPembelajaran.materi_en),
               indikator_penilaian: decode(rencanaPembelajaran.indikator_penilaian),
               kriteria_penilaian: decode(rencanaPembelajaran.kriteria_penilaian),
               metode_pembelajaran_luring: decode(rencanaPembelajaran.metode_pembelajaran_luring),
               metode_pembelajaran_daring: decode(rencanaPembelajaran.metode_pembelajaran_daring),
               mapping_cpmk_pembelajaran:
                  mapping_cpmk_pembelajaran?.map((item) => ({
                     value: String(item.pemetaan_cpmk.id),
                     label: item.pemetaan_cpmk.kode,
                  })) ?? [],
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      return (
         <Skeleton
            loading={isLoadingOptions || isLoadingDetail}
            className="mt-4"
            name="perkuliahan_kurikulum_matakuliah_detail_form_rencana_pembelajaran"
         >
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="sesi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="2" label="Pertemuan (Sesi) Ke" error={getFieldError(field)} disabled={true} />}
                     </form.AppField>
                     <form.AppField
                        name="id_jenis_pertemuan"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsJenisPertemuan))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select col="2" label="Jenis Pertemuan" options={optionsJenisPertemuan} error={getFieldError(field)} />
                        )}
                     </form.AppField>
                     <form.AppField name="mapping_cpmk_pembelajaran">
                        {(field) => (
                           <field.Combobox multiple={true} col="8" label="CPMK" options={optionsCPMK} error={getFieldError(field)} />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="materi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.TinymceEditor label="Materi Perkuliahan" height={300} error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="materi_en">
                        {(field) => <field.TinymceEditor label="Materi Perkuliahan (EN)" height={300} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="indikator_penilaian">
                        {(field) => <field.TinymceEditor label="Indikator Penilaian" height={300} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="kriteria_penilaian">
                        {(field) => <field.TinymceEditor label="Kriteria Penilaian" height={300} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="metode_pembelajaran_luring">
                        {(field) => <field.TinymceEditor label="Metode Pembelajaran Luring" height={300} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="metode_pembelajaran_daring">
                        {(field) => <field.TinymceEditor label="Metode Pembelajaran Daring" height={300} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
