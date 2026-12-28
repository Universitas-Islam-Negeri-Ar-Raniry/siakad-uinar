import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { decode } from "html-entities";
import DOMPurify from "dompurify";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { StatusTugasAkhirBadge } from "@/components/status-tugas-akhir-badge";
import { Link } from "react-router-dom";

export default function Index({ contentDetail }: { contentDetail: TugasAkhir }) {
   return (
      <FieldSet>
         <FieldGroup>
            <div className="row">
               <DetailList>
                  <DetailItem label="NIM" value={contentDetail?.riwayat_pendidikan?.nim} />
                  <DetailItem label="Nama Mahasiswa" value={contentDetail?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa} />
                  <DetailItem
                     label="Judul"
                     value={<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(decode(contentDetail?.judul)) }} />}
                  />
                  <DetailItem
                     label="Judul (EN)"
                     value={<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(decode(contentDetail?.judul_en)) }} />}
                  />
                  <DetailItem label="Topik" value={contentDetail?.topik} />
                  <DetailItem label="Topik (EN)" value={contentDetail?.topik_en} />
                  {contentDetail?.dosen_pembimbing_ta?.map((item) => (
                     <DetailItem label={`Pembimbing ${item.pembimbing_ke}`} key={item.id} value={joinNullable(item?.nip, item?.nama)} />
                  ))}
               </DetailList>
            </div>
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Tanggal Pengajuan" value={formatTanggalID(contentDetail?.tanggal_pengajuan)} />
                  <DetailItem label="Tanggal Mulai" value={formatTanggalID(contentDetail?.tanggal_mulai)} />
                  <DetailItem label="Tanggal SK" value={formatTanggalID(contentDetail?.tanggal_sk)} />
                  <DetailItem label="Periode Mulai" value={contentDetail?.periode_mulai?.nama} />
                  <DetailItem label="Tahap" value={contentDetail?.tahap_aturan_tugas_akhir?.tahap_tugas_akhir?.nama} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Status" value={<StatusTugasAkhirBadge status={contentDetail?.status} />} />
                  <DetailItem label="Tanggal Selesai" value={formatTanggalID(contentDetail?.tanggal_selesai)} />
                  <DetailItem label="Nomor SK" value={contentDetail?.nomor_sk} />
                  <DetailItem label="Periode Selesai" value={contentDetail?.periode_selesai?.nama} />
               </DetailList>
            </div>
            <div className="row">
               <DetailList>
                  <DetailItem
                     label="Abstrak"
                     value={<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(decode(contentDetail?.abstrak)) }} />}
                  />
                  <DetailItem
                     label="File Skripsi (Final)"
                     value={
                        <Link target="_blank" to={String(contentDetail?.link_berkas_tugas_akhir)}>
                           {contentDetail?.link_berkas_tugas_akhir}
                        </Link>
                     }
                  />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
