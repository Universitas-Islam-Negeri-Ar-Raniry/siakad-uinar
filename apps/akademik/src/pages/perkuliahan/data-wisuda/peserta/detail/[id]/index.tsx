import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { endpoint } from "../../utils";
import { DetailItem, DetailList } from "@/lib/detail";
import { Skeleton } from "boneyard-js/react";
import { joinNullable } from "@/lib/utils";
import type { PesertaWisuda } from "@/lib/types/peserta_wisuda";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<PesertaWisuda>({
      id,
      endpoint,
   });

   return (
      <Skeleton loading={isLoading} name="perkuliahan_data_wisuda_peserta_detail">
         <CardDetail title="Peserta Wisuda" endpoint={endpoint}>
            <div className="row">
               <DetailList col="6">
                  <DetailItem
                     label="Mahasiswa Yudisium"
                     value={joinNullable(content?.riwayat_pendidikan?.nim, content?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa)}
                  />
                  <DetailItem label="Angkatan" value={content?.riwayat_pendidikan?.angkatan} />
                  <DetailItem
                     label="Program Studi"
                     value={joinNullable(
                        content?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
                        content?.riwayat_pendidikan?.program_studi?.nama,
                     )}
                  />
                  <DetailItem
                     label="Periode Wisuda"
                     value={joinNullable(content?.periode_wisuda?.nama, content?.periode_wisuda?.periode?.nama)}
                  />
                  <DetailItem
                     label="Periode Yudisium"
                     value={joinNullable(
                        content?.peserta_yudisium?.periode_yudisium?.nama,
                        content?.peserta_yudisium?.periode_yudisium?.periode?.nama,
                     )}
                  />
                  <DetailItem label="IPK" value={String(content?.ipk)} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Setuju Ikut Wisuda" value={<StatusIyaTidakBadge status={content?.setuju_ikut_wisuda} />} />
                  <DetailItem
                     label="Validasi Mengikuti Wisuda"
                     value={<StatusIyaTidakBadge status={content?.validasi_mengikuti_wisuda} />}
                  />
                  <DetailItem label="Hadir Dalam Wisuda" value={<StatusIyaTidakBadge status={content?.hadir_dalam_wisuda} />} />
                  <DetailItem label="Jumlah Undangan" value={String(content?.jumlah_undangan)} />
               </DetailList>
            </div>
         </CardDetail>
      </Skeleton>
   );
}
