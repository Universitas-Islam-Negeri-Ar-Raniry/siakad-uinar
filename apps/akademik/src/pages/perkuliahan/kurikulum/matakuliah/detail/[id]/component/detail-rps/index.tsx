import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { DetailItem, DetailList } from "@/lib/detail";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { MatakuliahRps } from "@/lib/types/matakuliah_rps";
import { formatTanggalID } from "@/lib/utils";
import { sanitizeRichText } from "@/lib/sanitize";
import { endpoint } from "../../utils";
import { Skeleton } from "boneyard-js/react";

export default function Index({ content }: { content: Matakuliah & { periode_aktif: number } }) {
   const { content: contentDetail, isLoading } = useGetQueryDetail<MatakuliahRps>({
      endpoint,
      id: "detail-rps",
      params: {
         id_tahun_kurikulum: String(content.id_tahun_kurikulum),
         id_periode: String(content.periode_aktif),
         id_matakuliah: String(content.id),
      },
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="perkuliahan_kurikulum_matakuliah_detail_detail_rps">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <div className="row">
                  <DetailList>
                     <DetailItem label="Tanggal Penyusunan" value={formatTanggalID(contentDetail.tanggal_penyusunan)} />
                     <DetailItem
                        label="Deskripsi Mata Kuliah"
                        value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(contentDetail.deskripsi) }} />}
                     />
                     <DetailItem
                        label="Deskripsi Mata Kuliah (EN)"
                        value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(contentDetail.deskripsi_en) }} />}
                     />
                     <DetailItem
                        label="Tujuan Mata Kuliah"
                        value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(contentDetail.tujuan) }} />}
                     />
                     <DetailItem
                        label="Materi Pembelajaran"
                        value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(contentDetail.materi) }} />}
                     />
                     <DetailItem
                        label="Pustaka Utama"
                        value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(contentDetail.pustaka_utama) }} />}
                     />
                     <DetailItem
                        label="Pustaka Pendukung"
                        value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(contentDetail.pustaka_pendukung) }} />}
                     />
                     <DetailItem
                        label="Media Perangkat Lunak"
                        value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(contentDetail.media_perangkat_lunak) }} />}
                     />
                     <DetailItem
                        label="Media Perangkat Keras"
                        value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(contentDetail.media_perangkat_keras) }} />}
                     />
                     {/* <DetailItem label="Dokumen RPS" /> */}
                  </DetailList>
               </div>
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
