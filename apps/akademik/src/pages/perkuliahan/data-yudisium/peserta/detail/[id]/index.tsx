import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { endpoint } from "../../utils";
import type { PesertaYudisium } from "@/lib/types/peserta_yudisium";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import { formatTanggalID } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<PesertaYudisium>({
      id,
      endpoint,
   });

   return (
      <Skeleton loading={isLoading} name="perkuliahan_data_yudisium_peserta_detail">
         <CardDetail title="Peserta Yudisium" endpoint={endpoint}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <DetailList col="12">
                        <DetailItem label="NIM" value={content?.riwayat_pendidikan?.nim} />
                        <DetailItem label="Nama Mahasiswa" value={content?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa} />
                        <DetailItem label="Periode Yudisium" value={content?.periode_yudisium?.nama} />
                        <DetailItem label="Periode Akademik" value={content?.periode_yudisium?.periode?.nama} />
                        <DetailItem label="Tanggal Keluar" value={formatTanggalID(content?.tanggal_keluar)} />
                        <DetailItem label="Tanggal SK Yudisium" value={formatTanggalID(content?.tanggal_sk_yudisium)} />
                        <DetailItem label="Nomor SK Yudisium" value={content?.nomor_sk_yudisium} />
                        <DetailItem label="Tanggal Ijazah" value={formatTanggalID(content?.tanggal_ijazah)} />
                        <DetailItem label="Nomor Ijazah dari Perguruan Tinggi" value={content?.nomor_ijazah_pt} />
                        <DetailItem label="Tanggal Transkrip" value={formatTanggalID(content?.tanggal_transkrip)} />
                        <DetailItem label="Nomor Transkrip" value={content?.nomor_transkrip} />
                        <DetailItem label="Nomor SKPI" value={content?.nomor_skpi} />
                        <DetailItem label="Tanggal SKPI" value={formatTanggalID(content?.tanggal_skpi)} />
                        <DetailItem label="Nomor Ijazah Nasional (PISN/Sertifikat Profesi)" value={content?.nomor_ijazah_nasional} />
                        <DetailItem label="NIRL" value={content?.nirl} />
                     </DetailList>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardDetail>
      </Skeleton>
   );
}
