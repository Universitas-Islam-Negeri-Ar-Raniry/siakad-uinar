import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { KurikulumProdi } from "@/lib/types/kurikulum_prodi";
import { endpoint } from "../../utils";
import type { SkalaNilai } from "@/lib/types/skala_nilai";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { JenisSyaratMatkulPrasyarat } from "@/lib/types/jenis_syarat_matkul_prasyarat";
import type { KonsentrasiProgramStudi } from "@/lib/types/konsentrasi_program_studi";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { matakuliahKurikulumFormDefaults } from "@/lib/types/matakuliah_kurikulum";
import { useCallback, useMemo } from "react";
import { status_mk_kurikulum } from "@/lib/types/status_mk_kurikulum";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Spinner } from "@/components/ui/spinner";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";

export default function FormMatkul({ content }: { content: KurikulumProdi }) {
   const { id_program_studi, id_tahun_kurikulum, program_studi } = content;

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      skala_nilai: SkalaNilai[];
      matakuliah: Matakuliah[];
      jenis_syarat_matkul_prasyarat: JenisSyaratMatkulPrasyarat[];
      konsentrasi_program_studi: KonsentrasiProgramStudi[];
   }>({
      endpoint: `${endpoint}/matakuliah-kurikulum`,
      id: "options",
      params: {
         id_program_studi: String(id_program_studi),
         id_tahun_kurikulum: String(id_tahun_kurikulum),
      },
   });

   const optionsMatakuliah = useSelectOptions(
      contentOptions?.matakuliah?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.kode, item.nama, `${item.sks} SKS`),
      })),
      "value",
      "label",
   );
   const optionsSemester = useMemo(() => {
      const maxStudi = Number(program_studi?.tingkat_pend?.max_studi ?? 0);

      return Array.from({ length: maxStudi }, (_, i) => ({
         value: String(i + 1),
         label: String(i + 1),
      }));
   }, [program_studi?.tingkat_pend?.max_studi]);
   const optionsSkalaNilai = useSelectOptions(contentOptions?.skala_nilai, "id", "grade");
   const optionStatusMK = useSelectOptions(
      Object.keys(status_mk_kurikulum).map((key) => ({
         value: String(key),
         label: enumToLabel(key),
      })),
      "value",
      "label",
   );
   const optionsMKPaket = useSelectOptions(
      Object.keys(iya_tidak).map((item) => ({
         value: String(item),
         label: enumToLabel(item),
      })),
      "value",
      "label",
   );

   const form = useAppForm({
      defaultValues: {
         ...matakuliahKurikulumFormDefaults,
         matakuliah: { value: "", label: "" },
      },
      onSubmit: ({ value }) => {
         const formValues = {
            ...value,
            id_program_studi,
            id_matakuliah: value?.matakuliah?.value,
            id_kurikulum_prodi: content?.id,
         };

         onSubmit(formValues);
      },
   });

   const { isPending, onSubmit } = useSubmitData({
      endpoint: `${endpoint}/matakuliah-kurikulum`,
      form,
      redirect: false,
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_kurikulum_kurikulum_prodi_detail_mata_kuliah_form_matkul" className="mt-4">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="matakuliah"
                     validators={{
                        onChange: ({ value }) => {
                           if (!value || typeof value !== "object" || !(value as Record<string, unknown>).value) {
                              return "Field wajib diisi";
                           }
                           return undefined;
                        },
                     }}
                  >
                     {(field) => {
                        return <field.Combobox label="Mata Kuliah" col="7" options={optionsMatakuliah} error={getFieldError(field)} />;
                     }}
                  </form.AppField>
                  <form.AppField
                     name="semester"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsSemester))(String(value)),
                     }}
                  >
                     {(field) => {
                        return <field.Select label="Semester" col="1" options={optionsSemester} error={getFieldError(field)} />;
                     }}
                  </form.AppField>
                  <form.AppField
                     name="nilai_min"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsSkalaNilai))(String(value)),
                     }}
                  >
                     {(field) => {
                        return <field.Select label="Nilai Min." col="1" options={optionsSkalaNilai} error={getFieldError(field)} />;
                     }}
                  </form.AppField>
                  <form.AppField
                     name="status"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionStatusMK))(String(value)),
                     }}
                  >
                     {(field) => {
                        return <field.Select label="Status MK." col="1" options={optionStatusMK} error={getFieldError(field)} />;
                     }}
                  </form.AppField>
                  <form.AppField
                     name="is_paket"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsMKPaket))(String(value)),
                     }}
                  >
                     {(field) => {
                        return <field.Select label="MK Paket" col="1" options={optionsMKPaket} error={getFieldError(field)} />;
                     }}
                  </form.AppField>
                  <div className="col-md-1 col-12">
                     <Button className="mt-6" onClick={handleSubmit} disabled={isPending}>
                        {isPending ? <Spinner /> : <Plus />} Tambah
                     </Button>
                  </div>
               </div>
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
