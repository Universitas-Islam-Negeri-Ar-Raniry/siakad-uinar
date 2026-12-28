import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { KelompokAktivitasMahasiswa } from "@/lib/types/kelompok_aktivitas_mahasiswa";
import { useParams } from "react-router-dom";
import { endpoint } from "../../utils";
import { DetailItem, DetailList } from "@/lib/detail";
import { Skeleton } from "boneyard-js/react";
import { StatusBadge } from "@/components/status-badge";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<KelompokAktivitasMahasiswa>({
      id,
      endpoint,
   });

   return (
      <Skeleton loading={isLoading} name="kemahasiswaan_aktivitas_kelompok_aktivitas_detail">
         <CardDetail title="Kelompok Aktivitas" endpoint={endpoint}>
            <div className="row">
               <DetailList col="12">
                  <DetailItem label="Jenis Aktivitas" value={content?.jenis_aktivitas_mahasiswa?.nama} />
                  {content?.id_jenis_aktivitas_mahasiswa === 12 && (
                     <DetailItem label="Jenis Prestasi" value={content?.jenis_prestasi?.nama} />
                  )}
                  <DetailItem label="Parent Kelompok" value={content?.kelompok_aktivitas_mahasiswa?.nama} />
                  <DetailItem label="Nama Kelompok" value={content?.nama} />
                  <DetailItem label="Nama Kelompok (EN)" value={content?.nama_en} />
                  <DetailItem label="Poin" value={content?.poin} />
                  <DetailItem label="Aktif" value={<StatusBadge status={content?.aktif} />} />
               </DetailList>
            </div>
         </CardDetail>
      </Skeleton>
   );
}
