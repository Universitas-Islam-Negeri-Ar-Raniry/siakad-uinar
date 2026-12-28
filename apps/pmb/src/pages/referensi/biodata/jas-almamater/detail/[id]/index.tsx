import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { JasAlmamater } from "@/lib/types/jas_almamater";
import { Skeleton } from "boneyard-js/react";
import { Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { endpoint } from "../../utils";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<JasAlmamater>({
      endpoint,
      id,
   });

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="referensi_biodata_jas_almamater_detail">
            <CardDetail
               title="Jas Almamater"
               endpoint={endpoint}
               cardAction={
                  <Button asChild>
                     <Link to={`${endpoint}/forms/${id}`}>
                        <Pencil /> Ubah
                     </Link>
                  </Button>
               }
            >
               <FieldSet>
                  <FieldLegend>Informasi Jas Almamater</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Kode"
                              value={
                                 content?.kode ? (
                                    <Badge variant="secondary" className="font-mono">
                                       {content.kode}
                                    </Badge>
                                 ) : undefined
                              }
                           />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Nama" value={content?.nama} />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>
            </CardDetail>
         </Skeleton>
      </PageTransition>
   );
}
