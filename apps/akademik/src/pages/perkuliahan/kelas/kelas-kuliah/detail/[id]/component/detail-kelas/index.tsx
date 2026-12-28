import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { DetailItem, DetailList } from "@/lib/detail";
import type { KelasKuliah } from "@/lib/types/kelas_kuliah";
import { enumToLabel, formatTanggalID, isNotEmpty, joinNullable } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { lazy } from "react";

const SebaranKelas = lazy(() => import("./sebaran-kelas"));

export default function Index({ id, endpoint }: { id: string; endpoint: string }) {
   const { content, isLoading } = useGetQueryDetail<KelasKuliah>({
      endpoint,
      id,
   });

   return (
      <Skeleton loading={isLoading} name="perkuliahan_kelas_kelas_kuliah_detail_detail_kelas">
         {isNotEmpty(content) && (
            <>
               <FieldSet>
                  <FieldGroup className="gap-3">
                     <div className="row">
                        <DetailList col="6">
                           <DetailItem label="Periode Akademik" value={content.periode.nama} />
                           <DetailItem
                              label="Program Studi"
                              value={joinNullable(content.program_studi.tingkat_pend.jenjang, content.program_studi.nama)}
                           />
                           <DetailItem label="Tahun Kurikulum" value={content.tahun_kurikulum.tahun} />
                           <DetailItem
                              label="Mata Kuliah"
                              value={joinNullable(
                                 content.matakuliah_kurikulum.matakuliah.kode,
                                 content.matakuliah_kurikulum.matakuliah.nama,
                                 `(${joinNullable(`${content.matakuliah_kurikulum.matakuliah.sks} SKS`, `Semester ${content.matakuliah_kurikulum.semester}`)})`,
                              )}
                           />
                           <DetailItem label="Nama Kelas" value={content.nama} />
                           <DetailItem label="Sistem Kuliah" value={content.sistem_kuliah.nama} />
                           <DetailItem label="Kapasitas" value={content.kapasitas} />
                           <DetailItem label="Lingkup Kelas" value={content.lingkup_kelas.nama} />
                        </DetailList>
                        <DetailList col="6">
                           <DetailItem label="Mode Kelas" value={content.mode_kelas.nama} />
                           <DetailItem label="Tanggal Mulai" value={formatTanggalID(content.tanggal_mulai)} />
                           <DetailItem label="Tanggal Selesai" value={formatTanggalID(content.tanggal_selesai)} />
                           <DetailItem label="Jumlah Pertemuan" value={content.jumlah_pertemuan} />
                           <DetailItem label="MBKM" value={enumToLabel(content.is_mbkm)} />
                           <DetailItem label="Nama Kelas MBKM" value={content.nama_kelas_mbkm} />
                           <DetailItem label="Tanggal Tutup Pendaftaran MBKM" value={formatTanggalID(content.tanggal_tutup_mbkm)} />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>
               <BoneSuspense className="mt-4" name="perkuliahan_kelas_kelas_kuliah_detail_detail_kelas_sebaran_kelas">
                  <SebaranKelas content={content.sebaran_kelas} />
               </BoneSuspense>
            </>
         )}
      </Skeleton>
   );
}
