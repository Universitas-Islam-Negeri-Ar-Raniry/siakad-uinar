import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { KegiatanPendukung } from "@/lib/types/kegiatan_pendukung";
import { formatTanggalID, joinNullable } from "@/lib/utils";

export default function Index({ content }: { content: KegiatanPendukung }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem
                     label="Unit"
                     value={joinNullable(content?.program_studi?.tingkat_pend?.jenjang, content?.program_studi?.nama)}
                  />
                  <DetailItem label="Periode Akademik" value={content?.periode?.nama} />
                  <DetailItem label="Jenis Kegiatan" value={content?.jenis_kegiatan_pendukung?.nama} />
                  <DetailItem label="Nama Kegiatan" value={content?.nama} />
                  <DetailItem label="Nama Kegiatan (EN)" value={content?.nama_en} />
                  <DetailItem label="Kelompok" value={content?.kelompok} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Nama Instansi" value={content?.instansi?.nama} />
                  <DetailItem label="Alamat Instansi" value={content?.instansi?.alamat} />
                  <DetailItem label="Tanggal Mulai" value={formatTanggalID(content?.tanggal_mulai)} />
                  <DetailItem label="Tanggal Selesai" value={formatTanggalID(content?.tanggal_selesai)} />
                  <DetailItem label="Nomor SK" value={content?.nomor_sk} />
                  <DetailItem label="Tanggal SK" value={formatTanggalID(content?.tanggal_sk)} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
