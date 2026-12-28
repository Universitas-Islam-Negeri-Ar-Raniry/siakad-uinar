import { DetailItem, DetailList } from "@/lib/detail";
import type { PerguruanTinggi } from "@/lib/types/perguruan_tinggi";
import { formatTanggalID } from "@/lib/utils";

export default function Biodata({ content }: { content: PerguruanTinggi }) {
   return (
      <div className="row">
         <DetailList col="6">
            <DetailItem label="Kode Unit" value={content?.kode} />
            <DetailItem label="Nama Unit" value={content?.nama} />
            <DetailItem label="Nama Unit (EN)" value={content?.nama_en} />
            <DetailItem label="Nama Singkat" value={content?.nama_singkat} />
            <DetailItem label="Jenis Perguruan Tinggi" value={content?.jenis_perguruan_tinggi?.nama} />
         </DetailList>
         <DetailList col="6">
            <DetailItem label="Lembaga Naungan" value={content?.lembaga_naungan?.nama} />
            <DetailItem label="Periode Berdiri" value={content?.periode?.nama} />
            <DetailItem label="No. SK Pendirian" value={content?.nomor_sk_pendirian} />
            <DetailItem label="Tanggal SK Pendirian" value={formatTanggalID(content?.tanggal_sk_pendirian)} />
         </DetailList>
      </div>
   );
}
