import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Wilayah } from "@/lib/types/wilayah";
import { Skeleton } from "boneyard-js/react";
import { Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { endpoint } from "../../utils";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<Wilayah>({
      endpoint,
      id,
   });

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="referensi_wilayah_kecamatan_detail">
            <CardDetail
               title="Kecamatan"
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
                  <FieldLegend>Informasi Kecamatan</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Kode Kecamatan"
                              value={
                                 content?.id ? (
                                    <Badge variant="secondary" className="font-mono">
                                       {content.id}
                                    </Badge>
                                 ) : undefined
                              }
                           />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Nama Kecamatan" value={content?.nama} />
                           <DetailItem label="Kabupaten/Kota" value={content?.wilayah?.nama} />
                           <DetailItem label="Provinsi" value={content?.wilayah?.wilayah?.nama} />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>
            </CardDetail>
         </Skeleton>
      </PageTransition>
   );
}
