import { FieldGroup, FieldSet } from "@/components/ui/field";
import { endpoint } from "../../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { RincianKegiatanPendukung } from "@/lib/types/rincian_kegiatan_pendukung";
import { DetailItem, DetailList } from "@/lib/detail";
import { formatTanggalID } from "@/lib/utils";
import { decode } from "html-entities";
import DOMPurify from "dompurify";
import { Skeleton } from "boneyard-js/react";
import { Separator } from "@/components/ui/separator";

export default function DetailRincianKegiatan({ detailID }: { detailID: string }) {
   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<RincianKegiatanPendukung>({
      endpoint: `${endpoint}/rincian-kegiatan`,
      id: detailID,
   });

   return (
      <Skeleton loading={isLoadingDetail} name="perkuliahan_kegiatan_pendukung_detail_rincian_kegiatan_detail" className="mt-4">
         <Separator className="mt-4" />
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <div className="row">
                  <DetailList col="12">
                     <DetailItem label="Tanggal Kegiatan" value={formatTanggalID(contentDetail?.tanggal_kegiatan)} />
                     <DetailItem label="NIP Pembimbing" value={contentDetail?.pembimbing_kegiatan_pendukung?.nip_pembimbing} />
                     <DetailItem label="Nama Pembimbing" value={contentDetail?.pembimbing_kegiatan_pendukung?.nama_pembimbing} />
                     <DetailItem label="Topik" value={contentDetail?.topik} />
                     <DetailItem
                        label="Deskripsi Kegiatan"
                        value={<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(decode(contentDetail?.deskripsi)) }} />}
                     />
                     <DetailItem label="Link Pendukung" value={contentDetail?.link_pendukung} />
                     <DetailItem label="Lampiran Pendukung" value={contentDetail?.lampiran_pendukung} />
                  </DetailList>
               </div>
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
