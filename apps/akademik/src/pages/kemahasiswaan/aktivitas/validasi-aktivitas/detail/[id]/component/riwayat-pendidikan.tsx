import { DetailItem, DetailList } from "@/lib/detail";
import type { ContentDetail } from "../../../utils";
import { joinNullable } from "@/lib/utils";

export default function RiwayatPendidikan({ content }: { content: ContentDetail }) {
   return (
      <div className="row">
         <DetailList col="6">
            <DetailItem label="NIM" value={content?.riwayat_pendidikan?.nim} />
            <DetailItem label="Nama Mahasiswa" value={content?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa} />
            <DetailItem
               label="Program Studi"
               value={joinNullable(
                  content?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
                  content?.riwayat_pendidikan?.program_studi?.nama,
               )}
            />
            <DetailItem label="Semester" value={content?.riwayat_pendidikan?.status_semester?.[0]?.semester} />
            <DetailItem label="Total Poin" value={content?.total_poin} />
         </DetailList>
         <DetailList col="6">
            <DetailItem label="Fakultas" value={content?.riwayat_pendidikan?.program_studi?.fakultas?.nama} />
            <DetailItem label="Periode Masuk" value={content?.riwayat_pendidikan?.periode?.nama} />
            <DetailItem label="IPK" value={content?.riwayat_pendidikan?.status_semester?.[0]?.ipk} />
            <DetailItem label="Total Poin Valid" value={content?.total_poin_valid} />
         </DetailList>
      </div>
   );
}
