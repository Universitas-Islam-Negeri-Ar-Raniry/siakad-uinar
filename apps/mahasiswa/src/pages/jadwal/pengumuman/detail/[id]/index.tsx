import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { DetailSection } from "@/components/section-panel";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { Pengumuman } from "@/lib/types/pengumuman";
import { formatTanggalID, isNotEmpty, timeAgo } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { ExternalLink, FileText, Info } from "lucide-react";
import { useParams } from "react-router-dom";
import { endpoint, getUnitName } from "../../utils";

const isSafeUrl = (url?: string | null): url is string => {
   if (!url) return false;

   try {
      const { protocol } = new URL(url);
      return protocol === "http:" || protocol === "https:";
   } catch {
      return false;
   }
};

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<Pengumuman | null>({ endpoint, id });

   return (
      <Skeleton loading={isLoading} name="jadwal_pengumuman_detail">
         <CardDetail title="Pengumuman" endpoint={endpoint}>
            {content && isNotEmpty(content) ? (
               <div className="space-y-4">
                  <div className="space-y-2">
                     <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold">{content.judul}</h2>
                     </div>
                  </div>
                  <DetailSection icon={Info} title="Informasi" description="Waktu terbit, unit penerbit, dan lampiran pengumuman.">
                     <DetailList>
                        <DetailItem
                           label="Diterbitkan"
                           value={content.create_at ? `${formatTanggalID(content.create_at)} (${timeAgo(content.create_at)})` : "-"}
                        />
                        <DetailItem label="Unit" value={getUnitName(content.fakultas, content.program_studi)} />
                        {isSafeUrl(content.link_file) && (
                           <DetailItem
                              label="Lampiran"
                              value={
                                 <Button asChild variant="link" className="h-auto p-0">
                                    <a href={content.link_file} target="_blank" rel="noopener noreferrer">
                                       <ExternalLink /> buka lampiran
                                    </a>
                                 </Button>
                              }
                           />
                        )}
                     </DetailList>
                  </DetailSection>
                  <DetailSection icon={FileText} title="Isi Pengumuman" description="Isi lengkap pengumuman yang diterbitkan.">
                     <div
                        className="text-sm leading-relaxed [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
                        dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.pengumuman) }}
                     />
                  </DetailSection>
               </div>
            ) : (
               !isLoading && (
                  <Empty>
                     <EmptyHeader>
                        <EmptyTitle>Pengumuman tidak ditemukan</EmptyTitle>
                        <EmptyDescription>Pengumuman ini mungkin sudah tidak aktif atau telah dihapus.</EmptyDescription>
                     </EmptyHeader>
                  </Empty>
               )
            )}
         </CardDetail>
      </Skeleton>
   );
}
