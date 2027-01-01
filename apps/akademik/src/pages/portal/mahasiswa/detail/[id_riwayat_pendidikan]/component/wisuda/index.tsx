import { Skeleton } from "boneyard-js/react";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { DetailItem, DetailList } from "@/lib/detail";
import type { PesertaWisuda } from "@/lib/types/peserta_wisuda";
import type { PesertaYudisium } from "@/lib/types/peserta_yudisium";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { endpoint } from "../../utils";
import { GagalMemuatTab, KeadaanTab } from "../keadaan-tab";

type DataWisuda = {
   peserta_yudisium?: PesertaYudisium | null;
   peserta_wisuda?: PesertaWisuda[];
};

const formatTanggal = (value?: Date) => formatTanggalID(value, "dd MMMM yyyy");

export default function Index({ id_riwayat_pendidikan }: { id_riwayat_pendidikan: string }) {
   const { content, isLoading, error, refetch } = useGetQueryDetail<DataWisuda>({
      endpoint: `${endpoint}/wisuda`,
      params: { id_riwayat_pendidikan },
   });

   if (error) {
      return <GagalMemuatTab onCobaLagi={() => void refetch()} />;
   }

   const { peserta_yudisium: yudisium, peserta_wisuda: wisuda = [] } = content;

   return (
      <Skeleton loading={isLoading} className="mt-4" name="portal_mahasiswa_detail_overview">
         {yudisium || wisuda.length > 0 ? (
            <div className="mt-4 space-y-4">
               {yudisium && (
                  <section className="border-t pt-4">
                     <h3 className="mb-3 text-sm font-semibold">Yudisium</h3>
                     <div className="row gap-y-1">
                        <DetailList col="6">
                           <DetailItem
                              label="Periode Yudisium"
                              value={joinNullable(yudisium.periode_yudisium.nama, yudisium.periode_yudisium.periode?.nama)}
                           />
                           <DetailItem label="Nomor SK" value={yudisium.nomor_sk_yudisium} />
                           <DetailItem label="Tanggal SK" value={formatTanggal(yudisium.tanggal_sk_yudisium)} />
                           <DetailItem label="IPK" value={yudisium.ipk ? Number(yudisium.ipk).toFixed(2) : "-"} />
                           <DetailItem label="Predikat" value={yudisium.predikat_kelulusan?.nama_id} />
                        </DetailList>
                        <DetailList col="6">
                           <DetailItem label="Nomor Ijazah Nasional" value={yudisium.nomor_ijazah_nasional} />
                           <DetailItem label="Tanggal Ijazah" value={formatTanggal(yudisium.tanggal_ijazah)} />
                           <DetailItem label="Pengambilan Ijazah" value={formatTanggal(yudisium.tanggal_pengambilan_ijazah)} />
                           <DetailItem label="Nomor Transkrip" value={yudisium.nomor_transkrip} />
                           <DetailItem label="Tanggal Transkrip" value={formatTanggal(yudisium.tanggal_transkrip)} />
                        </DetailList>
                     </div>
                  </section>
               )}
               {wisuda.length === 0 && (
                  <p className="text-muted-foreground border-t pt-4 text-sm">Belum terdaftar sebagai peserta wisuda.</p>
               )}
               {wisuda.map((item) => (
                  <section key={item.id} className="border-t pt-4">
                     <h3 className="mb-3 text-sm font-semibold">Wisuda</h3>
                     <div className="row gap-y-1">
                        <DetailList col="6">
                           <DetailItem
                              label="Periode Wisuda"
                              value={joinNullable(item.periode_wisuda.nama, item.periode_wisuda.periode?.nama)}
                           />
                           <DetailItem label="Jumlah Undangan" value={item.jumlah_undangan} />
                        </DetailList>
                        <DetailList col="6">
                           <DetailItem label="Setuju Ikut Wisuda" value={<StatusIyaTidakBadge status={item.setuju_ikut_wisuda} />} />
                           <DetailItem
                              label="Validasi Mengikuti Wisuda"
                              value={<StatusIyaTidakBadge status={item.validasi_mengikuti_wisuda} />}
                           />
                           <DetailItem label="Hadir Dalam Wisuda" value={<StatusIyaTidakBadge status={item.hadir_dalam_wisuda} />} />
                        </DetailList>
                     </div>
                  </section>
               ))}
            </div>
         ) : (
            <KeadaanTab judul="Belum ada data wisuda" keterangan="Mahasiswa ini belum terdaftar sebagai peserta yudisium maupun wisuda." />
         )}
      </Skeleton>
   );
}
