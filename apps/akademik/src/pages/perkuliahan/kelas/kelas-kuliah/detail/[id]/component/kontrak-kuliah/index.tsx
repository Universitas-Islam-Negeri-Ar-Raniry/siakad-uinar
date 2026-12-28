import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { DetailItem, DetailList } from "@/lib/detail";
import type { KontrakKuliah } from "@/lib/types/kontrak_kuliah";
import { sanitizeRichText } from "@/lib/sanitize";

export default function KontrakKuliah({ id, endpoint }: { id: string; endpoint: string }) {
   const { content, isLoading } = useGetQueryDetail<KontrakKuliah>({
      endpoint,
      params: {
         id_kelas_kuliah: String(id),
      },
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <FieldSet className="mt-4">
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="12">
                  <DetailItem
                     label="Isi Kontrak Kuliah"
                     value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.isi_kontrak) }} />}
                  />
                  <DetailItem label="Dokumen" value={content.dokumen} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
