import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint } from "../../../../utils";
import type { KonsultasiBimbinganTa } from "@/lib/types/konsultasi_bimbingan_ta";
import { DetailItem, DetailList } from "@/lib/detail";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import StatusPeriksaBadge from "../status-periksa";
import { Link } from "react-router-dom";
import { Skeleton } from "boneyard-js/react";
import { Separator } from "@/components/ui/separator";

export default function DetailBimbingan({ detailID }: { detailID: string }) {
   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<KonsultasiBimbinganTa>({
      endpoint: `${endpoint}/bimbingan`,
      id: detailID,
   });

   return (
      <Skeleton loading={isLoadingDetail} name="perkuliahan_data_tugas_akhir_daftar_detail_component_bimbingan_detail">
         <Separator className="mt-4" />
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <div className="row">
                  <DetailList col="6">
                     <DetailItem
                        label="Dosen Pembimbing"
                        value={joinNullable(contentDetail?.dosen_pembimbing_ta?.nip, contentDetail?.dosen_pembimbing_ta?.nama)}
                     />
                     <DetailItem label="Tanggal Bimbingan" value={formatTanggalID(contentDetail?.tanggal_bimbingan)} />
                  </DetailList>
                  <DetailList col="6">
                     <DetailItem label="Topik Bimbingan" value={contentDetail?.topik} />
                     <DetailItem
                        label="Status"
                        value={
                           <StatusPeriksaBadge
                              nilai={contentDetail?.disetujui}
                              catatan={contentDetail?.catatan}
                              labelSetuju="Disetujui"
                              labelTolak="Ditolak"
                           />
                        }
                     />
                  </DetailList>
               </div>
               <div className="row -mt-2">
                  <DetailList>
                     <DetailItem label="Deskripsi Bimbingan" value={contentDetail?.deskripsi} />
                  </DetailList>
               </div>
            </FieldGroup>
         </FieldSet>
         <FieldSet className="mt-4">
            <FieldLegend>Pendukung</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <DetailList col="12">
                     <DetailItem label="Link" value={contentDetail?.link_pendukung} />
                     <DetailItem
                        label="Lampiran"
                        value={
                           <Link target="_blank" to={String(contentDetail?.lampiran_konsultasi_ta?.view_link)} className="hover:underline">
                              {contentDetail?.lampiran_konsultasi_ta?.file_name}
                           </Link>
                        }
                     />
                  </DetailList>
               </div>
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
