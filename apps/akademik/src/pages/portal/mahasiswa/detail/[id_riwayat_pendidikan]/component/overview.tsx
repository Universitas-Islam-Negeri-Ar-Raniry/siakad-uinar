import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { DetailProps } from "../utils";
import { joinNullable } from "@/lib/utils";

export default function Overview({ content }: { content: DetailProps }) {
   const jenisKeluar = content?.riwayat_pendidikan?.jenis_keluar;
   const statusSemester = content?.riwayat_pendidikan?.status_semester;

   const semester = statusSemester?.length > 0 ? statusSemester[0].semester : "-";

   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="NIM" value={content?.riwayat_pendidikan?.nim} />
                  <DetailItem label="Nama Mahasiswa" value={content?.mahasiswa?.nama_mahasiswa} />
                  <DetailItem
                     label="Program Studi"
                     value={joinNullable(
                        content?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
                        content?.riwayat_pendidikan?.program_studi?.nama,
                     )}
                  />
                  <DetailItem
                     label="Status Mahasiswa"
                     value={jenisKeluar ? jenisKeluar?.nama : content?.riwayat_pendidikan?.status_mahasiswa?.nama}
                  />
                  <DetailItem label="Angkatan" value={String(content?.riwayat_pendidikan?.id_periode_masuk).slice(0, -1)} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Tahun Kurikulum" value={content?.riwayat_pendidikan?.tahun_kurikulum?.tahun} />
                  <DetailItem label="Semester" value={semester} />
                  <DetailItem
                     label="Pembimbing Akademik"
                     value={joinNullable(
                        content?.riwayat_pendidikan?.pembimbing_akademik?.nip,
                        content?.riwayat_pendidikan?.pembimbing_akademik?.nama,
                     )}
                  />
                  <DetailItem label="SKS Lulus / IPK Lulus" />
                  <DetailItem label="Total SKS / IPK" />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
