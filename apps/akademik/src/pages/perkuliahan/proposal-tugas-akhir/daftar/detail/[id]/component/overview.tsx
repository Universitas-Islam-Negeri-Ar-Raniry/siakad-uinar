import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import { formatTanggalID, joinNullable } from "@/lib/utils";

export default function Overview({ content }: { content: ProposalTugasAkhir & { sks_lulus: number } }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="NIM" value={content.riwayat_pendidikan.nim} />
                  <DetailItem label="Nama Mahasiswa" value={content.riwayat_pendidikan.mahasiswa?.nama_mahasiswa} />
                  <DetailItem
                     label="Program Studui"
                     value={joinNullable(
                        content.riwayat_pendidikan.program_studi.tingkat_pend.jenjang,
                        content.riwayat_pendidikan.program_studi.nama,
                     )}
                  />
                  <DetailItem label="Judul Diajukan" value={content.judul} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="SKS Lulus" value={content.sks_lulus} />
                  <DetailItem
                     label="Jenis Tugas Akhir"
                     value={content.riwayat_pendidikan.program_studi.informasi_akademik_program_studi?.jenis_aktivitas_mahasiswa?.nama}
                  />
                  <DetailItem label="Tanggal Pengajuan" value={formatTanggalID(content.tanggal_pengajuan)} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
