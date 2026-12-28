import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormsValues, endpoint, type ContentOptions } from "../../../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { moda_pelaksanaan } from "@/lib/types/moda_pelaksanaan";
import { useEffect, useMemo, useRef, useState } from "react";
import { useGetQuery } from "@/hooks/use-get-query";
import { useDeferredQuery } from "@/hooks/use-deferred-query";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Separator } from "@/components/ui/separator";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { dosenPengujiTaFormDefaults, mapDosenPengujiTaToFormValues, type DosenPengujiTaFormValues } from "@/lib/types/dosen_penguji_ta";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { useCariPegawai } from "@/lib/simpeg";
import { mapJadwalUjianTaToFormValues, type JadwalUjianTa } from "@/lib/types/jadwal_ujian_ta";
import { Skeleton } from "boneyard-js/react";

export const FormsEditJadwalUjian = withForm({
   defaultValues: appFormsValues,
   props: {
      detailID: "" as string,
   },
   render: function Render({ form, detailID }) {
      const [keywordRuangan, setKeywordRuangan] = useState<string>("");
      const [keywordDosen, setKeywordDosen] = useState<string>("");
      const [optionExistPenguji, setOptionExistPenguji] = useState<{ value: string; label: string; nama: string }[]>([]);

      const deffered = useDeferredQuery(keywordRuangan);

      const { results: daftarRuangan } = useGetQuery({
         endpoint: `${endpoint}/jadwal-ujian/cari-ruangan`,
         usePagination: false,
         params: deffered ? { keyword: deffered } : {},
         enabled: Boolean(deffered),
      });

      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
         endpoint: `${endpoint}/jadwal-ujian`,
         id: "options-forms",
      });

      const { data: daftarDosen } = useCariPegawai(useDeferredQuery(keywordDosen));

      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({
            value: item,
            label: enumToLabel(item).toUpperCase(),
         })),
         "value",
         "label",
      );
      const optionsSlotWaktu = useSelectOptions(contentOptions?.slot_waktu ?? [], "id", "waktu");
      const optionsJenisRuangan = useSelectOptions(
         Object.keys(moda_pelaksanaan).map((item) => ({
            value: item,
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );
      const optionsRuangan = useSelectOptions(daftarRuangan, "id", "kode.nama.keterangan");
      const optionsPenguji = useSelectOptions(daftarDosen, "id", "id.nama");

      const optionsPengujiRef = useRef(optionsPenguji);
      optionsPengujiRef.current = optionsPenguji;

      // Menyimpan seluruh dosen yang pernah dimuat agar nama tetap dapat
      // diresolusi walaupun hasil pencarian terkini sudah berubah.
      const daftarPengujiRef = useRef(new Map<string, (typeof optionsPenguji)[number]>());
      useEffect(() => {
         for (const option of optionsPenguji) {
            daftarPengujiRef.current.set(option.value, option);
         }
      }, [optionsPenguji]);

      const columns = useMemo(
         () =>
            defineColumns<DosenPengujiTaFormValues>()([
               {
                  header: "aksi",
                  cell: ({ row }) => {
                     return (
                        <DataTableAction
                           id={String(row.index)}
                           useDetail={false}
                           useEdit={false}
                           onDelete={() => form.removeFieldValue("dosen_penguji", row.index)}
                        />
                     );
                  },
                  meta: {
                     className: "text-center w-20",
                  },
               },
               {
                  header: "penguji ke",
                  meta: { className: "text-center w-30" },
                  cell: ({ row }) => {
                     return (
                        <form.AppField
                           name={`dosen_penguji[${row.index}].penguji_ke`}
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => <field.Input type="number" error={getFieldError(field)} className="text-center" placeholder="Ke" />}
                        </form.AppField>
                     );
                  },
               },
               {
                  header: "dosen penguji",
                  cell: ({ row }) => {
                     return (
                        <form.AppField
                           name={`dosen_penguji[${row.index}].nip`}
                           validators={{
                              onChange: ({ value }) => {
                                 if (value) {
                                    const selected =
                                       daftarPengujiRef.current.get(String(value)) ??
                                       optionExistPenguji.find((item) => item.value === String(value));
                                    form.setFieldValue(`dosen_penguji[${row.index}].nama`, selected ? String(selected.nama) : "");
                                 }

                                 return composeValidators(required)(String(value));
                              },
                           }}
                        >
                           {(field) => (
                              <field.Combobox
                                 error={getFieldError(field)}
                                 placeholder="Dosen Penguji"
                                 onSearch={setKeywordDosen}
                                 options={[...optionsPengujiRef.current, ...optionExistPenguji]}
                              />
                           )}
                        </form.AppField>
                     );
                  },
               },
            ]),
         [form, optionExistPenguji],
      );

      const { content: detailContent, isLoading: isLoadingDetail } = useGetQueryDetail<JadwalUjianTa>({
         endpoint: `${endpoint}/jadwal-ujian`,
         id: detailID,
      });

      useEffect(() => {
         form.reset(
            {
               ...appFormsValues,
               ...mapJadwalUjianTaToFormValues(detailContent),
               dosen_penguji: detailContent?.dosen_penguji_ta?.map((item) => mapDosenPengujiTaToFormValues(item)) ?? [],
            },
            { keepDefaultValues: true },
         );

         setOptionExistPenguji(
            detailContent?.dosen_penguji_ta?.map((item) => ({
               value: String(item.nip),
               label: joinNullable(item.nip, item.nama),
               nama: String(item.nama ?? ""),
            })) ?? [],
         );
      }, [detailContent, form]);

      const selectedRuangUjian = [
         {
            value: String(detailContent?.id_ruang_kuliah),
            label: joinNullable(
               detailContent?.ruang_kuliah?.kode,
               detailContent?.ruang_kuliah?.nama,
               detailContent?.ruang_kuliah?.keterangan,
            ),
         },
      ];

      return (
         <Skeleton
            loading={isLoadingOptions || isLoadingDetail}
            name="perkuliahan_data_tugas_akhir_daftar_detail_component_jadwal_ujian_forms"
         >
            <div className="mt-4">
               <Separator />
               <FieldSet className="mt-4">
                  <form.Subscribe selector={(state) => state.values.jenis_ruangan}>
                     {(jenisRuangan) => {
                        const isDaring = jenisRuangan === moda_pelaksanaan.DARING;

                        return (
                           <FieldGroup className="gap-3">
                              <div className="row">
                                 <form.AppField
                                    name="tanggal_ujian"
                                    validators={{
                                       onChange: ({ value }) => composeValidators(required)(String(value)),
                                    }}
                                 >
                                    {(field) => <field.DatePicker col="2" label="Tanggal Ujian" error={getFieldError(field)} />}
                                 </form.AppField>
                                 <form.AppField
                                    name="waktu_mulai"
                                    validators={{
                                       onChange: ({ value }) =>
                                          composeValidators(required, (val) => notInList(val, optionsSlotWaktu))(String(value)),
                                    }}
                                 >
                                    {(field) => (
                                       <field.Select col="2" label="Waktu Mulai" error={getFieldError(field)} options={optionsSlotWaktu} />
                                    )}
                                 </form.AppField>
                                 <form.AppField
                                    name="waktu_selesai"
                                    validators={{
                                       onChange: ({ value }) =>
                                          composeValidators(required, (val) => notInList(val, optionsSlotWaktu))(String(value)),
                                    }}
                                 >
                                    {(field) => (
                                       <field.Select
                                          col="2"
                                          label="Waktu Selesai"
                                          error={getFieldError(field)}
                                          options={optionsSlotWaktu}
                                       />
                                    )}
                                 </form.AppField>
                                 <form.AppField
                                    name="jenis_ruangan"
                                    validators={{
                                       onChange: ({ value }) => {
                                          if (value === "LURING") {
                                             form.setFieldValue("url_ujian", "");
                                          } else if (value === "DARING") {
                                             form.setFieldValue("id_ruang_kuliah", "");
                                          }

                                          return composeValidators(required, (val) => notInList(val, optionsJenisRuangan))(String(value));
                                       },
                                    }}
                                 >
                                    {(field) => (
                                       <field.Select
                                          col="2"
                                          label="Jenis Ruangan"
                                          error={getFieldError(field)}
                                          options={optionsJenisRuangan}
                                       />
                                    )}
                                 </form.AppField>
                                 <form.AppField
                                    name="id_ruang_kuliah"
                                    validators={{
                                       onChangeListenTo: ["jenis_ruangan"],
                                       onChange: ({ value, fieldApi }) => {
                                          if (fieldApi.form.getFieldValue("jenis_ruangan") === "LURING") {
                                             return composeValidators(required, (val) =>
                                                notInList(val, [...optionsRuangan, ...selectedRuangUjian]),
                                             )(String(value));
                                          }
                                          return undefined;
                                       },
                                    }}
                                 >
                                    {(field) => (
                                       <field.Combobox
                                          col="4"
                                          label="Ruang Ujian"
                                          error={getFieldError(field)}
                                          options={[...optionsRuangan, ...selectedRuangUjian]}
                                          onSearch={setKeywordRuangan}
                                          disabled={isDaring}
                                       />
                                    )}
                                 </form.AppField>
                              </div>
                              <div className="row">
                                 <form.AppField
                                    name="mengulang"
                                    validators={{
                                       onChange: ({ value }) =>
                                          composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                                    }}
                                 >
                                    {(field) => (
                                       <field.Select
                                          col="2"
                                          label="Ujian mengulang/perbaikan"
                                          error={getFieldError(field)}
                                          options={optionsIyaTidak}
                                       />
                                    )}
                                 </form.AppField>
                                 <form.AppField
                                    name="url_ujian"
                                    validators={{
                                       onChangeListenTo: ["jenis_ruangan"],
                                       onChange: ({ value, fieldApi }) => {
                                          if (fieldApi.form.getFieldValue("jenis_ruangan") === "DARING") {
                                             return composeValidators(required)(String(value));
                                          }
                                          return undefined;
                                       },
                                    }}
                                 >
                                    {(field) => (
                                       <field.Input col="10" label="URL Ujian Daring" error={getFieldError(field)} disabled={!isDaring} />
                                    )}
                                 </form.AppField>
                              </div>
                           </FieldGroup>
                        );
                     }}
                  </form.Subscribe>
               </FieldSet>
               <FieldSet className="mt-4">
                  <FieldLegend>Dosen Penguji</FieldLegend>
                  <FieldGroup>
                     <form.Field name="dosen_penguji" mode="array">
                        {(field) => {
                           const values = field?.state?.value ?? [];

                           return (
                              <DataTable
                                 usePagination={false}
                                 total={values.length}
                                 data={values}
                                 columns={columns}
                                 useTableFooter={true}
                                 tableFooterNode={
                                    <TableRow>
                                       <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" colSpan={3}>
                                          <Button className="h-7" onClick={() => field.pushValue({ ...dosenPengujiTaFormDefaults })}>
                                             <Plus /> Tambah Dosen Penguji
                                          </Button>
                                       </TableCell>
                                    </TableRow>
                                 }
                              />
                           );
                        }}
                     </form.Field>
                  </FieldGroup>
               </FieldSet>
            </div>
         </Skeleton>
      );
   },
});
