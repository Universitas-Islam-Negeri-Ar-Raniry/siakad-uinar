import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { StatusProposalBadge } from "@/components/status-proposal-badge";
import DOMPurify from "dompurify";
import { decode } from "html-entities";

export default function Index({ content }: { content: ProposalTugasAkhir }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList>
                  <DetailItem label="NIM" value={content.riwayat_pendidikan.nim} />
                  <DetailItem label="Nama Mahasiswa" value={content.riwayat_pendidikan.mahasiswa?.nama_mahasiswa} />
                  <DetailItem
                     label="Program Studi"
                     value={joinNullable(
                        content.riwayat_pendidikan.program_studi.tingkat_pend.jenjang,
                        content.riwayat_pendidikan.program_studi.nama,
                     )}
                  />
                  <DetailItem label="Tanggal Pengajuan" value={formatTanggalID(content.tanggal_pengajuan)} />
                  <DetailItem label="Topik" value={content.topik} />
                  <DetailItem label="Topik (EN)" value={content.topik_en} />
                  <DetailItem label="Judul" value={content.judul} />
                  <DetailItem label="Judul (EN)" value={content.judul_en} />
                  <DetailItem
                     label="Abstrak"
                     value={<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(decode(content?.abstrak)) }} />}
                  />
                  <DetailItem label="Status Pengajuan" value={<StatusProposalBadge status={content.status} />} />
                  <DetailItem label="Catatan" value={content.catatan} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
