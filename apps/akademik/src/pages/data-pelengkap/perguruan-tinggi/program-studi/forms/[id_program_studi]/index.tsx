import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import type { Fakultas } from "@/lib/types/fakultas";
import { mapProgramStudiToFormValues, programStudiFormDefaults, transformProgramStudi, type ProgramStudi } from "@/lib/types/program_studi";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { lazy, useEffect } from "react";
import { toast } from "sonner";
import {
   informasiAkademikProgramStudiFormDefaults,
   mapInformasiAkademikProgramStudiToFormValues,
   transformInformasiAkademikProgramStudi,
} from "@/lib/types/informasi_akademik_program_studi";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import { type LembagaAkreditasi } from "@/lib/types/lembaga_akreditasi";
import {
   akreditasiProgramStudiFormDefaults,
   mapAkreditasiProgramStudiToFormValues,
   transformAkreditasiProgramStudi,
} from "@/lib/types/akreditasi_program_studi";
import type { Akreditasi } from "@/lib/types/akreditasi";
import { Separator } from "@/components/ui/separator";
import type { KelompokProdi } from "@/lib/types/kelompok_prodi";
import type { KebutuhanLulusan } from "@/lib/types/kebutuhan_lulusan";
import { kontakProgramStudiFormDefaults, mapKontakProgramStudiToFormValues } from "@/lib/types/kontak_program_studi";
import { informasiProgramStudiFormDefaults, mapInformasiProgramStudiToFormValues } from "@/lib/types/informasi_program_studi";
import { useParams } from "react-router-dom";
import { decode } from "html-entities";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const endpoint = "/data-pelengkap/perguruan-tinggi/program-studi";

const OverviewForms = lazy(() =>
   import("../overview-forms").then((module) => ({
      default: module.OverviewForms,
   })),
);

const PejabatForms = lazy(() =>
   import("../pejabat-forms").then((module) => ({
      default: module.PejabatForms,
   })),
);

const InformasiAkademikForms = lazy(() =>
   import("../informasi-akademik-forms").then((module) => ({
      default: module.InformasiAkademikForms,
   })),
);

const AkreditasiForms = lazy(() =>
   import("../akreditasi-forms").then((module) => ({
      default: module.AkreditasiForms,
   })),
);

const KontakForms = lazy(() =>
   import("../kontak-forms").then((module) => ({
      default: module.KontakForms,
   })),
);

const InformasiForms = lazy(() =>
   import("../informasi-forms").then((module) => ({
      default: module.InformasiForms,
   })),
);

export default function Index() {
   const { id_program_studi } = useParams();

   const form = useAppForm({
      defaultValues: {
         ...programStudiFormDefaults,
         pejabat_program_studi: {
            ketua: { value: "", label: "" },
            sekretaris: { value: "", label: "" },
         },
         informasi_akademik_program_studi: informasiAkademikProgramStudiFormDefaults,
         akreditasi_program_studi: akreditasiProgramStudiFormDefaults,
         kontak_program_studi: kontakProgramStudiFormDefaults,
         informasi_program_studi: informasiProgramStudiFormDefaults,
      },
      onSubmit: ({ value }) => {
         resetServerErrors(form);

         const payload = transformProgramStudi({
            ...value,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            informasi_akademik_program_studi: transformInformasiAkademikProgramStudi(value.informasi_akademik_program_studi as any),
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            akreditasi_program_studi: transformAkreditasiProgramStudi(value.akreditasi_program_studi as any),
            kontak_program_studi: { ...value.kontak_program_studi },
            informasi_program_studi: { ...value.informasi_program_studi },
         });

         onSubmit(payload);
      },
      onSubmitInvalid() {
         resetServerErrors(form);

         const InvalidInput = document.querySelector('[aria-invalid="true"]') as HTMLInputElement;
         InvalidInput?.focus();
         toast.error("Validasi gagal");
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
   }) as any;

   const { isLoading: isLoadingEdit, content: contentDetail } = useGetQueryDetail<ProgramStudi>({
      endpoint,
      id: id_program_studi,
   });

   useEffect(() => {
      const base = mapProgramStudiToFormValues(contentDetail);
      const informasi_akademik_program_studi = mapInformasiAkademikProgramStudiToFormValues(contentDetail.informasi_akademik_program_studi);
      const akreditasi_program_studi = mapAkreditasiProgramStudiToFormValues(contentDetail.akreditasi_program_studi);
      const kontak_program_studi = mapKontakProgramStudiToFormValues(contentDetail.kontak_program_studi);
      const informasi_program_studi = mapInformasiProgramStudiToFormValues({
         deskripsi: decode(contentDetail.informasi_program_studi?.deskripsi),
         visi: decode(contentDetail.informasi_program_studi?.visi),
         misi: decode(contentDetail.informasi_program_studi?.misi),
         kompetensi: decode(contentDetail.informasi_program_studi?.kompetensi),
         capaian: decode(contentDetail.informasi_program_studi?.capaian),
      });

      form.reset({
         ...base,
         pejabat_program_studi: {
            ketua: {
               value: contentDetail.pejabat_program_studi?.ketua,
               label: joinNullable(contentDetail.pejabat_program_studi?.ketua, contentDetail.pejabat_program_studi?.nama_ketua),
            },
            sekretaris: {
               value: contentDetail.pejabat_program_studi?.sekretaris,
               label: joinNullable(contentDetail.pejabat_program_studi?.sekretaris, contentDetail.pejabat_program_studi?.nama_sekretaris),
            },
         },
         informasi_akademik_program_studi,
         akreditasi_program_studi,
         kontak_program_studi,
         informasi_program_studi,
      });
   }, [contentDetail, form]);

   const { onSubmit, isPending } = useSubmitData({
      id: id_program_studi,
      form,
      endpoint,
      refetchQuery: [[endpoint], [`${endpoint}/${id_program_studi}`]],
   });

   const { content: contentOptions, isLoading } = useGetQueryDetail<{
      fakultas: Fakultas[];
      tingkat_pend: TingkatPend[];
      jenis_aktivitas_mahasiswa: JenisAktivitasMahasiswa[];
      lembaga_akreditasi: LembagaAkreditasi[];
      akreditasi: Akreditasi[];
      kelompok_prodi: KelompokProdi[];
      kebutuhan_lulusan: KebutuhanLulusan[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsFakultas = useSelectOptions(contentOptions.fakultas, "id", "nama");
   const optionsJenjangPendidikan = useSelectOptions(contentOptions.tingkat_pend, "id", "jenjang.keterangan");
   const optionsJenisAktivitas = useSelectOptions(contentOptions.jenis_aktivitas_mahasiswa, "id", "nama");
   const optionsLembagaAkreditasi = useSelectOptions(contentOptions.lembaga_akreditasi, "id", "nama");
   const optionsAkreditasi = useSelectOptions(contentOptions.akreditasi, "id", "nama");
   const optionsKelompokProdi = useSelectOptions(contentOptions.kelompok_prodi, "id", "nama");
   const optionsKebutuhanLulusan = useSelectOptions(contentOptions.kebutuhan_lulusan, "id", "nama");

   return (
      <Skeleton loading={isLoading || isLoadingEdit} name="data_pelengkap_perguruan_tinggi_program_studi_forms">
         <CardForms title="Program Studi" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_forms_overview_forms">
               <OverviewForms form={form} optionsFakultas={optionsFakultas} optionsJenjangPendidikan={optionsJenjangPendidikan} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_forms_pejabat_forms">
               <PejabatForms form={form} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_forms_informasi_akademik_forms">
               <InformasiAkademikForms form={form} optionsJenisAktivitas={optionsJenisAktivitas} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_forms_akreditasi_forms">
               <AkreditasiForms
                  form={form}
                  optionsLembagaAkreditasi={optionsLembagaAkreditasi}
                  optionsAkreditasi={optionsAkreditasi}
                  optionsKelompokProdi={optionsKelompokProdi}
                  optionsKebutuhanLulusan={optionsKebutuhanLulusan}
               />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_forms_kontak_forms">
               <KontakForms form={form} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_forms_informasi_forms">
               <InformasiForms form={form} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
