import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { lazy, useCallback, useEffect, useState } from "react";
import { mapKelasKuliahToFormValues, transformKelasKuliah, type KelasKuliah } from "@/lib/types/kelas_kuliah";
import { defaultValues, endpoint, tabsMenuForms, type FormOptions, type FormValues } from "../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { cn, getHariId, joinNullable, omitKeys } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { mapKelasKuliahJadwalToFormValues, transformKelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { useParams } from "react-router-dom";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const KelasForms = lazy(() =>
   import("../component/kelas-forms").then((module) => ({
      default: module.KelasForms,
   })),
);

const JadwalForms = lazy(() =>
   import("../component/jadwal").then((module) => ({
      default: module.JadwalForms,
   })),
);

const JadwalMingguanForms = lazy(() =>
   import("../component/jadwal-mingguan").then((module) => ({
      default: module.JadwalMingguanForms,
   })),
);

const SebaranProdiForms = lazy(() =>
   import("../component/sebaran-prodi").then((module) => ({
      default: module.SebaranProdiForms,
   })),
);

export default function Index() {
   const { id } = useParams();

   const [currentTab, setCurrentTab] = useState<string>("jadwal");

   const form = useAppForm({
      defaultValues: defaultValues as FormValues,
      onSubmit: ({ value }) => {
         const kelasKuliah = transformKelasKuliah(omitKeys(value, ["id_matakuliah"]));
         const roster = transformKelasKuliahJadwal(omitKeys(value.roster!, ["id_ruang_kuliah"]));

         onSubmit({
            ...kelasKuliah,
            id_matakuliah: value.id_matakuliah,
            jadwal: {
               id_metode_pembelajaran: value.jadwal?.id_metode_pembelajaran,
               nip_dosen_pengajar: value.jadwal?.nip_dosen_pengajar,
            },
            roster: { ...roster, id_ruang_kuliah: value.roster?.id_ruang_kuliah },
            sebaran_prodi: value.sebaran_prodi,
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[`${endpoint}/${id}`]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { isLoading: isLoadingOptions, content: contentOptions } = useGetQueryDetail<FormOptions>({
      endpoint,
      id: "options",
   });

   const { content: contentEdit, isLoading: isLoadingEdit } = useGetQueryDetail<KelasKuliah>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (!contentEdit || isLoadingEdit) return;

      const res = contentEdit;
      const dosenPengajar = res?.kelas_kuliah_dosen_pengajar?.[0] ?? {};
      const sebaranKelas = res.sebaran_kelas;
      const kelasJadwal = res.kelas_kuliah_jadwal?.[0];

      form.reset(
         {
            ...mapKelasKuliahToFormValues(omitKeys(res, ["id_matakuliah"])),
            id_matakuliah: {
               value: String(res.id_matakuliah),
               label: joinNullable(
                  res.matakuliah_kurikulum.matakuliah.kode,
                  res.matakuliah_kurikulum.matakuliah.nama,
                  `(${joinNullable(`${res.matakuliah_kurikulum.matakuliah.sks} SKS`, `SEMESTER ${res.matakuliah_kurikulum.semester}`)})`,
               ),
               sks: String(res.matakuliah_kurikulum.matakuliah.sks),
            },
            jadwal: {
               id_metode_pembelajaran: String(dosenPengajar.id_metode_pembelajaran),
               nip_dosen_pengajar: {
                  value: String(dosenPengajar.nip_dosen_pengajar),
                  label: joinNullable(dosenPengajar.nip_dosen_pengajar, dosenPengajar.nama_dosen_pengajar),
               },
            },
            sebaran_prodi: {
               checkall: false,
               items: sebaranKelas?.map((item) => ({
                  id_fakultas: false,
                  id_prodi: item.id_program_studi,
               })),
            },
            roster: {
               ...mapKelasKuliahJadwalToFormValues(omitKeys(kelasJadwal, ["id_ruang_kuliah"])),
               id_hari: String(getHariId(kelasJadwal?.tanggal)),
               id_ruang_kuliah: {
                  value: String(kelasJadwal?.id_ruang_kuliah),
                  label: joinNullable(
                     kelasJadwal?.ruang_kuliah?.kode,
                     kelasJadwal?.ruang_kuliah?.nama,
                     kelasJadwal?.ruang_kuliah?.keterangan,
                     `(${joinNullable(kelasJadwal?.ruang_kuliah?.fakultas?.nama, kelasJadwal?.ruang_kuliah?.program_studi?.nama)})`,
                  ),
               },
            },
         },
         {
            keepDefaultValues: true,
         },
      );
   }, [contentEdit, form, isLoadingEdit]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingEdit} name="perkuliahan_kelas_kelas_kuliah_forms">
         <CardForms title="Kelas Kuliah" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_forms_default_forms">
               <KelasForms form={form} contentOptions={contentOptions} />
            </BoneSuspense>
            <Tabs value={currentTab} className="mt-4" onValueChange={(key) => setCurrentTab(key)}>
               <TabsList>
                  {tabsMenuForms.map((item) => (
                     <TabsTrigger value={item.value} key={item.value}>
                        <item.icon /> {item.label}
                     </TabsTrigger>
                  ))}
               </TabsList>
            </Tabs>
            <div className={cn("p-2", currentTab !== "jadwal" && "hidden")}>
               <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_forms_jadwal_forms">
                  <JadwalForms form={form} contentOptions={contentOptions} />
               </BoneSuspense>
               <Separator className="mt-4" />
               <BoneSuspense className="mt-4" name="perkuliahan_kelas_kelas_kuliah_forms_jadwal_mingguan_forms">
                  <JadwalMingguanForms form={form} contentOptions={contentOptions} />
               </BoneSuspense>
            </div>
            <div className={cn("p-2", currentTab !== "sebaran-prodi" && "hidden")}>
               <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_forms_sebaran_prodi_forms">
                  <SebaranProdiForms form={form} contentOptions={contentOptions} />
               </BoneSuspense>
            </div>
         </CardForms>
      </Skeleton>
   );
}
