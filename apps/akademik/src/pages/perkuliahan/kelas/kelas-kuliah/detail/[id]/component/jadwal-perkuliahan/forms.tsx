import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { withForm } from "@/hooks/form";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { mapKelasKuliahJadwalToFormValues, type KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import type { SlotWaktu } from "@/lib/types/slot_waktu";
import { enumToLabel, isNotEmpty, joinNullable, omitKeys, useSelectOptions } from "@/lib/utils";
import { detailDefaultValues, filterJamKeluar, type DetailFormValues } from "../../../../utils";
import { useStore } from "@tanstack/react-store";
import { status_jadwal_kelas } from "@/lib/types/status_jadwal_kelas";
import { lazy, useEffect } from "react";
import { getFieldError } from "@/hooks/get-field-error";
import type { RuangKuliah } from "@/lib/types/ruang_kuliah";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

export const JadwalPerkuliahanForms = withForm({
   defaultValues: detailDefaultValues("jadwal-perkuliahan") as DetailFormValues,
   props: {
      IDEdit: "" as string,
      endpoint: "" as string,
   },
   render: function Render({ form, IDEdit, endpoint }) {
      const DosenPengajarForms = lazy(() =>
         import("./dosen-pengajar").then((module) => ({
            default: module.DosenPengajarForms,
         })),
      );

      const MateriForms = lazy(() =>
         import("./materi").then((module) => ({
            default: module.MateriForms,
         })),
      );

      const { isLoading: isLoadingOptions, content: contentOptions } = useGetQueryDetail<{
         slot_waktu: SlotWaktu[];
         ruang_kuliah: RuangKuliah[];
      }>({
         endpoint,
         id: "options",
      });

      const { isLoading, content: contentDetail } = useGetQueryDetail<KelasKuliahJadwal>({
         endpoint,
         id: IDEdit,
      });

      useEffect(() => {
         const base = mapKelasKuliahJadwalToFormValues(omitKeys(contentDetail, ["id_ruang_kuliah"]));
         const dosenPengajar = contentDetail?.kelas_kuliah_dosen_pengajar;
         const ruangKuliah = contentDetail?.ruang_kuliah;

         form.reset({
            ...base,
            dosen_pengajar: {
               value: String(dosenPengajar?.nip_dosen_pengajar),
               label: joinNullable(dosenPengajar?.nip_dosen_pengajar, dosenPengajar?.nama_dosen_pengajar),
            },
            id_ruang_kuliah: {
               value: String(ruangKuliah?.id),
               label: joinNullable(
                  ruangKuliah?.kode,
                  ruangKuliah?.nama,
                  ruangKuliah?.keterangan,
                  `(${joinNullable(ruangKuliah?.fakultas?.nama, ruangKuliah?.program_studi?.nama)})`,
               ),
            },
         });
      }, [contentDetail, form]);

      const jamMulai = useStore(form.store, (state) => state.values?.id_jam_mulai);

      const optionsSlotWaktu = useSelectOptions(contentOptions.slot_waktu, "id", "waktu");
      const optionsJamKeluar = useSelectOptions(
         filterJamKeluar({
            jamMasuk: optionsSlotWaktu.find((e) => e.value === jamMulai)?.label ?? "",
            sks: contentDetail?.kelas_kuliah?.matakuliah_kurikulum?.matakuliah?.sks ?? 0,
            data: optionsSlotWaktu,
         }),
         "value",
         "label",
      );
      const optionsStatus = useSelectOptions(
         Object.keys(status_jadwal_kelas).map((item) => ({ value: item, label: enumToLabel(item) })),
         "value",
         "label",
      );
      const optionsRuangKuliah = useSelectOptions(
         contentOptions?.ruang_kuliah?.map((item) => ({
            value: String(item.id),
            label: joinNullable(item.kode, item.nama, item.keterangan, `(${joinNullable(item.fakultas?.nama, item.program_studi?.nama)})`),
         })),
         "value",
         "label",
      );

      return (
         <Skeleton
            loading={isLoading || isLoadingOptions}
            className="mt-4"
            name="perkuliahan_kelas_kelas_kuliah_detail_jadwal_perkuliahan_forms"
         >
            {isNotEmpty(contentDetail) && (
               <>
                  <Separator className="mt-4" />
                  <FieldSet className="mt-4">
                     <FieldGroup className="gap-3">
                        <div className="row">
                           <form.AppField name="sesi">
                              {(field) => <field.Input col="1" label="Sesi" disabled={true} error={getFieldError(field)} />}
                           </form.AppField>
                           <form.AppField name="tanggal">{(field) => <field.DatePicker col="2" label="Tanggal Jadwal" />}</form.AppField>
                           <form.AppField name="id_jam_mulai">
                              {(field) => <field.Select col="1" label="Waktu Mulai" options={optionsSlotWaktu} />}
                           </form.AppField>
                           <form.AppField name="id_jam_selesai">
                              {(field) => <field.Select col="1" label="Waktu Selesai" options={optionsJamKeluar} />}
                           </form.AppField>
                           <form.AppField name="status_jadwal">
                              {(field) => <field.Select col="2" label="Status" options={optionsStatus} />}
                           </form.AppField>
                           <form.AppField name="id_ruang_kuliah">
                              {(field) => <field.Combobox col="5" label="Ruangan" options={optionsRuangKuliah} />}
                           </form.AppField>
                        </div>
                     </FieldGroup>
                  </FieldSet>
                  <Separator className="mt-4" />
                  <BoneSuspense className="mt-4" name="perkuliahan_kelas_kelas_kuliah_detail_jadwal_perkuliahan_forms_dosen_pengajar_forms">
                     <DosenPengajarForms form={form} contentDetail={contentDetail} />
                  </BoneSuspense>
                  <Separator className="mt-4" />
                  <BoneSuspense className="mt-4" name="perkuliahan_kelas_kelas_kuliah_detail_jadwal_perkuliahan_materi_forms">
                     <MateriForms form={form} />
                  </BoneSuspense>
               </>
            )}
         </Skeleton>
      );
   },
});
