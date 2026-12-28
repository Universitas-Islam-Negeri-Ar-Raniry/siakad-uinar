import { DetailItem, DetailList } from "@/lib/detail";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { joinNullable } from "@/lib/utils";

export default function Info({ content }: { content: ProgramStudi }) {
   return (
      <div className="row">
         <DetailList col="6">
            <DetailItem label="Program Studi" value={joinNullable(content?.tingkat_pend?.jenjang, content?.nama)} />
            <DetailItem
               label="Jenjang Pendidikan"
               value={joinNullable(content?.tingkat_pend?.jenjang, content?.tingkat_pend?.keterangan)}
            />
            <DetailItem
               label="Jenjang Pendidikan Lanjut"
               value={joinNullable(content?.info_skpi?.tingkat_pend?.jenjang, content?.info_skpi?.tingkat_pend?.keterangan)}
            />
            <DetailItem label="Syarat Penerimaan" value={content?.info_skpi?.syarat_penerimaan} />
            <DetailItem label="Syarat Penerimaan (EN)" value={content?.info_skpi?.syarat_penerimaan_en} />
            <DetailItem label="Lama Studi" value={content?.info_skpi?.lama_studi} />
            <DetailItem label="Jenis Pendidikan" value={content?.info_skpi?.jenis_pendidikan} />
            <DetailItem label="Jenis Pendidikan (EN)" value={content?.info_skpi?.jenis_pendidikan_en} />
         </DetailList>
         <DetailList col="6">
            <DetailItem label="Jenis Pendidikan Lanjut" value={content?.info_skpi?.jenis_pendidikan_lanjut} />
            <DetailItem label="Jenis Pendidikan Lanjut (EN)" value={content?.info_skpi?.jenis_pendidikan_lanjut_en} />
            <DetailItem label="Level KKNI (Jika Ada)" value={content?.info_skpi?.level_kkni} />
            <DetailItem label="Status Profesi (Jika Ada)" value={content?.info_skpi?.status_profesi} />
            <DetailItem label="Bahasa Pengantar" value={content?.info_skpi?.bahasa_pengantar} />
            <DetailItem label="Bahasa Pengantar (EN)" value={content?.info_skpi?.bahasa_pengantar_en} />
            <DetailItem label="Format Nomor SKPI" value={content?.info_skpi?.format_nomor} />
         </DetailList>
      </div>
   );
}
