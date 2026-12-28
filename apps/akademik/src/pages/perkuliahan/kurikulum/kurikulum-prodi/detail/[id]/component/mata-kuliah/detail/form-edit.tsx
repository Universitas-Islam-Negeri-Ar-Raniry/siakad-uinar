import { withForm } from "@/hooks/form";
import { endpoint, formDefaultValues, type MatakuliahKurikulumDetail } from "../../../utils";
import type { SkalaNilai } from "@/lib/types/skala_nilai";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { JenisSyaratMatkulPrasyarat } from "@/lib/types/jenis_syarat_matkul_prasyarat";
import type { KonsentrasiProgramStudi } from "@/lib/types/konsentrasi_program_studi";
import { lazy, useEffect, useMemo } from "react";
import { mapMatakuliahKurikulumToFormValues } from "@/lib/types/matakuliah_kurikulum";
import { mapMatakuliahPrasyaratToFormValues } from "@/lib/types/matakuliah_prasyarat";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { status_mk_kurikulum } from "@/lib/types/status_mk_kurikulum";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { DetailItem, DetailList } from "@/lib/detail";
import { Separator } from "@/components/ui/separator";
import { getFieldError } from "@/hooks/get-field-error";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

export const FormEdit = withForm({
   defaultValues: formDefaultValues("matakuliah-kurikulum"),
   props: {
      content: {} as MatakuliahKurikulumDetail,
   },
   render: function Render({ form, content }) {
      const FormMatkulPrasyarat = lazy(() =>
         import("./form-matkul-prasyarat").then((module) => ({
            default: module.FormMatkulPrasyarat,
         })),
      );
      const FormKonsentrasi = lazy(() =>
         import("./form-konsentrasi").then((module) => ({
            default: module.FormKonsentrasi,
         })),
      );

      const { id_program_studi, kurikulum_prodi } = content;
      const { id_tahun_kurikulum } = kurikulum_prodi;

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

      const optionsSemester = useMemo(() => {
         const maxStudi = Number(content?.kurikulum_prodi?.program_studi?.tingkat_pend?.max_studi ?? 0);

         return Array.from({ length: maxStudi }, (_, i) => ({
            value: String(i + 1),
            label: String(i + 1),
         }));
      }, [content?.kurikulum_prodi?.program_studi?.tingkat_pend?.max_studi]);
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
         Object.keys(iya_tidak).map((key) => ({
            value: String(key),
            label: enumToLabel(key),
         })),
         "value",
         "label",
      );

      useEffect(() => {
         if (!isLoadingOptions) {
            form.reset(
               {
                  ...mapMatakuliahKurikulumToFormValues(content),
                  matakuliah: {
                     value: String(content.id_matakuliah),
                     label: joinNullable(content.matakuliah?.kode, content.matakuliah?.nama),
                  },
                  parent_prasyarat: {
                     id_matakuliah_kurikulum: String(content.id),
                     matakuliah_prasyarat:
                        content?.parent_prasyarat?.matakuliah_prasyarat?.map((item) => {
                           return {
                              ...mapMatakuliahPrasyaratToFormValues(item),
                              id: String(item.id),
                              matakuliah_kurikulum: item.matakuliah_kurikulum,
                              jenis_syarat_matkul_prasyarat: item.jenis_syarat_matkul_prasyarat,
                           };
                        }) ?? [],
                  },
                  konsentrasi:
                     contentOptions?.konsentrasi_program_studi?.map((item) => ({
                        id: item.id,
                        nama: item.nama,
                        checked: Boolean(content.konsentrasi_matakuliah.find((e) => e.konsentrasi_program_studi.id === item.id)),
                     })) ?? [],
                  prasyarat:
                     (content?.matakuliah_kurikulum ?? []).map((item) => ({
                        id: item.id,
                        semester: item.semester,
                        id_jenis_syarat_matkul_prasyarat: "",
                        checked: Boolean(
                           content.parent_prasyarat?.matakuliah_prasyarat?.find((e) => e.id_matakuliah_kurikulum === item.id),
                        ),
                        matakuliah: {
                           kode: item.matakuliah.kode,
                           nama: item.matakuliah.nama,
                           sks: item.matakuliah.sks,
                        },
                     })) ?? [],
               },
               {
                  keepDefaultValues: true,
               },
            );
         }
         return () => {};
      }, [content, contentOptions?.konsentrasi_program_studi, form, isLoadingOptions]);

      return (
         <Skeleton loading={isLoadingOptions} name="perkuliahan_kurikulum_kurikulum_prodi_detail_mata_kuliah_detail_form_edit">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Mata Kuliah" value={joinNullable(content?.matakuliah?.kode, content?.matakuliah?.nama)} />
                  <DetailItem label="SKS" value={content?.matakuliah?.sks} />
               </DetailList>
            </div>
            <Separator />
            <div className="row">
               <form.AppField name="semester">
                  {(field) => <field.Select col="1" label="Semester" error={getFieldError(field)} options={optionsSemester} />}
               </form.AppField>
               <form.AppField name="nilai_min">
                  {(field) => <field.Select col="1" label="Nilai Min." error={getFieldError(field)} options={optionsSkalaNilai} />}
               </form.AppField>
               <form.AppField name="is_paket">
                  {(field) => <field.Select col="1" label="MK Paket" error={getFieldError(field)} options={optionsMKPaket} />}
               </form.AppField>
               <form.AppField name="status">
                  {(field) => <field.Select col="1" label="Status MK" error={getFieldError(field)} options={optionStatusMK} />}
               </form.AppField>
            </div>
            <div className="row">
               <form.AppField name="topik">{(field) => <field.TextArea label="Topik" col="6" className="h-40" />}</form.AppField>
               <form.AppField name="kompetensi_dasar">
                  {(field) => <field.TextArea label="Kompetensi Dasar" col="6" className="h-40" />}
               </form.AppField>
            </div>
            <BoneSuspense name="data_table">
               <FormMatkulPrasyarat form={form} contentOptions={contentOptions} />
            </BoneSuspense>
            <BoneSuspense name="data_table">
               <FormKonsentrasi form={form} />
            </BoneSuspense>
         </Skeleton>
      );
   },
});
