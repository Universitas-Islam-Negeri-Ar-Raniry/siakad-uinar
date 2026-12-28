import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { AllPt } from "@/lib/types/all_pt";
import { Skeleton } from "boneyard-js/react";
import { Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { endpoint } from "../../utils";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<AllPt>({
      endpoint,
      id,
   });

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="referensi_pendidikan_perguruan_tinggi_detail">
            <CardDetail
               title="Perguruan Tinggi"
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
                  <FieldLegend>Informasi Perguruan Tinggi</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Kode"
                              value={content?.kode ? <span className="font-mono font-medium">{content.kode}</span> : undefined}
                           />
                           <DetailItem label="Nama Perguruan Tinggi" value={content?.nama} />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Nama Singkat"
                              value={content?.nama_singkat ? <Badge variant="secondary">{content.nama_singkat}</Badge> : undefined}
                           />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>
            </CardDetail>
         </Skeleton>
      </PageTransition>
   );
}
