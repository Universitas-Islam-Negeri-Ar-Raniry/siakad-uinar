import { endpoint, type FilterParams, type KelasKuliahFormValuesRow } from "./utils";
import { mapKelasKuliahToFormValues, type KelasKuliah } from "@/lib/types/kelas_kuliah";
import { defineColumns } from "@/lib/define-columns";
import { joinNullable } from "@/lib/utils";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { lazy, useEffect, useState } from "react";
import { useAppForm } from "@/hooks/form";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table";
import { useGetQuery } from "@/hooks/use-get-query";
import { mapTahunKurikulumToFormValues } from "@/lib/types/tahun_kurikulum";
import { mapSkalaNilaiKurikulumToFormValues } from "@/lib/types/skala_nilai_kurikulum";
import { mapProgramStudiToFormValues } from "@/lib/types/program_studi";
import { mapTingkatPendToFormValues } from "@/lib/types/tingkat_pend";
import { mapKelasKuliahDosenPengajarToFormValues } from "@/lib/types/kelas_kuliah_dosen_pengajar";
import { mapPeriodeToFormValues } from "@/lib/types/periode";
import { mapMatakuliahToFormValues } from "@/lib/types/matakuliah";
import { mapSkalaNilaiToFormValues } from "@/lib/types/skala_nilai";
import { useSubmitData } from "@/hooks/use-submit-data";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { DialogKonfirmasi } from "./component/dialog-konfirmasi";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [pencarian, setPencarian] = useState<string>("");
   const [params, setParams] = useState<Partial<Record<FilterParams, string>>>({});

   const { results, isLoading, total, page, setPage } = useGetQuery<KelasKuliah>({
      endpoint,
      params,
   });

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search: pencarian }));
   };

   const form = useAppForm({
      defaultValues: {
         kelas_kuliah: [] as KelasKuliahFormValuesRow[],
      },
      onSubmit: ({ value }) => onSubmit(value),
   });

   const { onSubmit, isPending } = useSubmitData({
      endpoint,
      form,
      redirect: false,
   });

   useEffect(() => {
      if (isLoading || !results) return;

      form.reset(
         {
            kelas_kuliah:
               results.map((item) => {
                  const { tahun_kurikulum, periode, matakuliah, program_studi, kelas_kuliah_dosen_pengajar, ...kelasKuliah } = item;
                  const { tingkat_pend, ...valueProgramStudi } = program_studi;
                  const { skala_nilai_kurikulum, ...valueTahunKurikulum } = tahun_kurikulum;

                  return {
                     ...mapKelasKuliahToFormValues(kelasKuliah),
                     id: String(kelasKuliah.id),
                     tahun_kurikulum: {
                        ...mapTahunKurikulumToFormValues(valueTahunKurikulum),
                        skala_nilai_kurikulum:
                           skala_nilai_kurikulum?.map((snk) => {
                              const { skala_nilai, ...valueSkalaNilaiKurikulum } = snk;

                              return {
                                 ...mapSkalaNilaiKurikulumToFormValues(valueSkalaNilaiKurikulum),
                                 skala_nilai: mapSkalaNilaiToFormValues(skala_nilai),
                              };
                           }) ?? [],
                     },
                     program_studi: {
                        ...mapProgramStudiToFormValues(valueProgramStudi),
                        tingkat_pend: mapTingkatPendToFormValues(tingkat_pend),
                     },
                     kelas_kuliah_dosen_pengajar:
                        kelas_kuliah_dosen_pengajar?.map((kkdp) => mapKelasKuliahDosenPengajarToFormValues(kkdp)) ?? [],
                     periode: mapPeriodeToFormValues(periode),
                     matakuliah: mapMatakuliahToFormValues(matakuliah),
                     checked: false,
                  };
               }) ?? [],
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [form, isLoading, results]);

   const columns = defineColumns<KelasKuliahFormValuesRow>()([
      {
         header: (
            <>
               <form.AppField name={`kelas_kuliah`}>
                  {(field) => {
                     const values = field.state?.value as KelasKuliahFormValuesRow[] | undefined;
                     const allChecked = (values?.length ?? 0) > 0 && (values?.every((v) => v.checked) ?? false);

                     const handleCheckAll = (checked: boolean) => {
                        values?.forEach((_, index) => {
                           form.setFieldValue(`kelas_kuliah[${index}].checked`, checked);
                        });
                     };

                     return (
                        <div className="flex justify-center items-center gap-0 h-6">
                           <field.Checkbox checked={allChecked} onCheckedChange={handleCheckAll} />
                        </div>
                     );
                  }}
               </form.AppField>
            </>
         ),
         meta: {
            className: "text-center w-10",
         },
         cell: ({ row }) => {
            return (
               <form.AppField name={`kelas_kuliah[${row.index}].checked`}>
                  {(field) => (
                     <div className="flex justify-center items-center gap-0 h-6">
                        <field.Checkbox checked={Boolean(field.state.value)} onCheckedChange={(checked) => field.handleChange(checked)} />
                     </div>
                  )}
               </form.AppField>
            );
         },
      },
      {
         header: "kurikulum",
         meta: {
            className: "text-center",
         },
         accessorKey: "tahun_kurikulum.tahun",
      },
      {
         header: "periode",
         meta: {
            className: "text-center",
         },
         accessorKey: "periode.nama",
      },
      {
         header: "kelas",
         meta: { className: "text-center" },
         accessorKey: "nama",
      },
      {
         header: "kode mk",
         meta: { className: "text-center" },
         accessorKey: "matakuliah.kode",
      },
      {
         header: "nama mk",
         accessorKey: "matakuliah.nama",
      },
      {
         header: "sks",
         meta: { className: "text-center" },
         accessorKey: "matakuliah.sks",
      },
      {
         header: "prodi pengampu",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(original.program_studi.tingkat_pend.jenjang, original.program_studi.nama);
         },
      },
      {
         header: "pengajar",
         cell: ({ row }) => {
            const { original } = row;

            const dosenPengajar = original.kelas_kuliah_dosen_pengajar;

            if (dosenPengajar.length === 0) {
               return "-";
            }

            return (
               <div className="flex flex-col gap-1">
                  {dosenPengajar.map((item, index) => (
                     <span key={index} className="text-sm">
                        {item.nama_dosen_pengajar}
                     </span>
                  ))}
               </div>
            );
         },
      },
      {
         header: "pst",
         meta: {
            className: "text-center",
            tooltip: "Peserta Kelas",
         },
         accessorKey: "terisi",
      },
      {
         header: "nilai",
         meta: {
            className: "text-center",
            tooltip: "Nilai pemutihan yang ditentukan pada kurikulum prodi [Skala Nilai]",
         },
         cell: ({ row }) => {
            const { original } = row;
            const skalaNilai = original.tahun_kurikulum.skala_nilai_kurikulum;

            if (skalaNilai.length > 0) return skalaNilai[0]?.skala_nilai?.grade;
         },
      },
      {
         header: "aksi",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return (
               <DataTableAction
                  useDelete={false}
                  useEdit={false}
                  customDetailButton={
                     <Button className="h-6" variant="outline" asChild>
                        <Link to={`/perkuliahan/kelas/kelas-kuliah/detail/${id}`} target="_blank">
                           <Eye />
                        </Link>
                     </Button>
                  }
               />
            );
         },
      },
   ]);

   return (
      <Skeleton loading={isLoading} name="perkuliahan_kelas_pemutihan_nilai">
         <form.Field name="kelas_kuliah" mode="array">
            {(field) => {
               const values = field.state?.value;

               return (
                  <Card>
                     <CardHeader>
                        <CardTitle>Daftar Pemutihan Nilai</CardTitle>
                        <CardDescription>Menampilkan daftar seluruh pemutihan nilai yang tersedia pada sistem.</CardDescription>
                        <CardAction>
                           <DialogKonfirmasi form={form} isPending={isPending} />
                        </CardAction>
                     </CardHeader>
                     <CardContent className="space-y-4">
                        <BoneSuspense name="perkuliahan_kelas_pemutihan_nilai_filter">
                           <Filter
                              handleSearch={handleSearch}
                              pencarian={pencarian}
                              setPencarian={setPencarian}
                              params={params}
                              setParams={setParams}
                           />
                        </BoneSuspense>
                        <DataTable total={total} page={page} onPageChange={setPage} columns={columns} data={values} usePagination={true} />
                     </CardContent>
                  </Card>
               );
            }}
         </form.Field>
      </Skeleton>
   );
}
