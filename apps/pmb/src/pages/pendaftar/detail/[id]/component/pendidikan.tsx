import { DetailItem, DetailList } from "@/components/detail";
import { Button } from "@/components/ui/button";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { GraduationCap, Pencil, Plus } from "lucide-react";
import { lazy } from "react";
import { labelWilayah } from "../../../utils";
import type { PilihanProgramStudiTabProps } from "./pilihan-program-studi";
import {
   PENDIDIKAN_DETAIL_ID,
   isJenjangPerguruanTinggi,
   labelPerguruanTinggi,
   labelProdiPerguruanTinggi,
   labelSekolah,
   usePendidikan,
} from "./use-pendidikan";

const PendidikanForm = lazy(() => import("./pendidikan-form"));

/** Pendidikan terakhir pendaftar; form isi/ubah tampil di dalam tab. */
export default function Pendidikan({ content, openForms, onEdit, onCloseForms, onPendingChange, readOnly = false }: PilihanProgramStudiTabProps) {
   const idPendaftar = content?.id ?? "";
   const { content: data, isLoading } = usePendidikan(idPendaftar);
   const pendidikan = data?.pendidikan ?? null;
   const perguruanTinggi = pendidikan ? isJenjangPerguruanTinggi(pendidikan.id_jenjang_pend) : false;

   if (openForms) {
      return (
         <BoneSuspense name="pendaftar_detail_pendidikan_forms">
            <PendidikanForm idPendaftar={idPendaftar} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
         </BoneSuspense>
      );
   }

   return (
      <Skeleton loading={isLoading} name="pendaftar_detail_pendidikan">
         <FieldSet>
            <div className="flex flex-wrap items-start justify-between gap-2">
               <div className="space-y-1">
                  <FieldLegend>Pendidikan Terakhir</FieldLegend>
                  <FieldDescription>Jenjang dan asal institusi pendidikan terakhir pendaftar.</FieldDescription>
               </div>
               {!readOnly && (
                  <Button variant="outline" size="sm" onClick={() => onEdit(PENDIDIKAN_DETAIL_ID)}>
                     {pendidikan ? <Pencil /> : <Plus />} {pendidikan ? "Ubah" : "Isi Data Pendidikan"}
                  </Button>
               )}
            </div>
            {pendidikan ? (
               <div className="row gap-y-1">
                  <DetailList col="12 col-md-6">
                     <DetailItem label="Jenjang Pendidikan" value={pendidikan.jenjang_pend?.nama} />
                     <DetailItem label="Jenis Institusi" value={pendidikan.jenis_institusi?.nama} />
                     {perguruanTinggi ? (
                        <>
                           <DetailItem
                              label="Asal Perguruan Tinggi"
                              value={pendidikan.all_pt ? labelPerguruanTinggi(pendidikan.all_pt) : undefined}
                           />
                           <DetailItem
                              label="Program Studi Asal"
                              value={pendidikan.all_prodi ? labelProdiPerguruanTinggi(pendidikan.all_prodi) : undefined}
                           />
                        </>
                     ) : (
                        <>
                           <DetailItem label="Asal Sekolah" value={pendidikan.sekolah ? labelSekolah(pendidikan.sekolah) : undefined} />
                           <DetailItem label="Jurusan" value={pendidikan.nama_jurusan ?? undefined} />
                        </>
                     )}
                  </DetailList>
                  <DetailList col="12 col-md-6">
                     <DetailItem label="Wilayah Institusi" value={labelWilayah(pendidikan.wilayah) || undefined} />
                     <DetailItem label="NISN" value={pendidikan.nisn} />
                     <DetailItem label="Tahun Lulus" value={String(pendidikan.tahun_lulus)} />
                     {perguruanTinggi ? (
                        <>
                           <DetailItem label="NIM" value={pendidikan.nim ?? undefined} />
                           <DetailItem label="IPK" value={pendidikan.ipk === null ? undefined : String(pendidikan.ipk)} />
                           <DetailItem label="Jumlah SKS" value={pendidikan.sks === null ? undefined : String(pendidikan.sks)} />
                        </>
                     ) : (
                        <DetailItem label="Nilai UN" value={pendidikan.nilai_un ?? undefined} />
                     )}
                  </DetailList>
               </div>
            ) : (
               <p className="rounded-md border border-dashed px-4 py-3 text-sm text-muted-foreground">
                  <GraduationCap className="mr-2 inline size-4 align-text-bottom" />
                  Data pendidikan belum diisi.
               </p>
            )}
         </FieldSet>
      </Skeleton>
   );
}
