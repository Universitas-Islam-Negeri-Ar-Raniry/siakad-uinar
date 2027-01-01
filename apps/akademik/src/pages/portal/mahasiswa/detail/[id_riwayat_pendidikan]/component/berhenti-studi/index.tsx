import { Skeleton } from "boneyard-js/react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { DetailItem, DetailList } from "@/lib/detail";
import type { LulusDo } from "@/lib/types/lulus_do";
import { formatTanggalID } from "@/lib/utils";
import { endpoint } from "../../utils";
import { GagalMemuatTab, KeadaanTab } from "../keadaan-tab";

const formatTanggal = (value?: Date) => formatTanggalID(value, "dd MMMM yyyy");

export default function Index({ id_riwayat_pendidikan }: { id_riwayat_pendidikan: string }) {
   const { content, isLoading, error, refetch } = useGetQueryDetail<{ lulus_do?: LulusDo | null }>({
      endpoint: `${endpoint}/berhenti-studi`,
      params: { id_riwayat_pendidikan },
   });

   if (error) {
      return <GagalMemuatTab onCobaLagi={() => void refetch()} />;
   }

   const data = content.lulus_do;

   return (
      <Skeleton loading={isLoading} className="mt-4" name="portal_mahasiswa_detail_overview">
         {data ? (
            <div className="row mt-4 gap-y-3 border-t pt-4">
               <DetailList col="6">
                  <DetailItem label="Jenis Keluar" value={data.jenis_keluar.nama} />
                  <DetailItem label="Tanggal Keluar" value={formatTanggal(data.tanggal_keluar)} />
                  <DetailItem label="Periode Keluar" value={data.periode.nama} />
                  <DetailItem label="Keterangan" value={data.keterangan} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Nomor SK" value={data.nomor_sk_yudisium} />
                  <DetailItem label="Tanggal SK" value={formatTanggal(data.tanggal_sk_yudisium)} />
                  <DetailItem label="IPK" value={data.ipk ? Number(data.ipk).toFixed(2) : "-"} />
                  <DetailItem label="Nomor Ijazah" value={data.nomor_ijazah} />
                  <DetailItem label="Judul Tugas Akhir" value={data.judul_skripsi} />
               </DetailList>
            </div>
         ) : (
            <KeadaanTab judul="Tidak ada data berhenti studi" keterangan="Mahasiswa ini belum tercatat lulus atau keluar." />
         )}
      </Skeleton>
   );
}
