import { StatusTugasAkhirBadge } from "@/components/status-tugas-akhir-badge";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { formatTanggalID, joinNullable } from "@/lib/utils";

export default function Overview({ contentDetail }: { contentDetail: TugasAkhir & { total_sks_lulus: number } }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="NIM" value={contentDetail?.riwayat_pendidikan?.nim} />
                  <DetailItem
                     label="Program Studi"
                     value={joinNullable(
                        contentDetail?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
                        contentDetail?.riwayat_pendidikan?.program_studi?.nama,
                     )}
                  />
                  <DetailItem label="Periode Mulai" value={contentDetail?.periode_mulai?.nama} />
                  <DetailItem label="Tanggal Mulai" value={formatTanggalID(contentDetail?.tanggal_mulai)} />
                  <DetailItem label="Tahap" value={contentDetail?.tahap_aturan_tugas_akhir?.tahap_tugas_akhir?.nama} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Nama Mahasiswa" value={contentDetail?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa} />
                  <DetailItem
                     label="Jenis Tugas Akhir"
                     value={contentDetail?.tahap_aturan_tugas_akhir?.aturan_tugas_akhir?.jenis_aktivitas_mahasiswa?.nama}
                  />
                  <DetailItem label="SKS Lulus" value={contentDetail?.riwayat_pendidikan?.status_semester?.[0]?.total_sks_lulus} />
                  <DetailItem
                     label="Judul Tugas Akhir"
                     value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(contentDetail?.judul) }} />}
                  />
                  <DetailItem label="Status" value={<StatusTugasAkhirBadge status={contentDetail?.status} />} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
