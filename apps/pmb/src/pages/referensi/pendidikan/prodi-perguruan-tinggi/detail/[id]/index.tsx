import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { AllProdi } from "@/lib/types/all_prodi";
import { Skeleton } from "boneyard-js/react";
import { Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { endpoint } from "../../utils";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<AllProdi>({
      endpoint,
      id,
   });

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="referensi_pendidikan_prodi_perguruan_tinggi_detail">
            <CardDetail
               title="Prodi Perguruan Tinggi"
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
                  <FieldLegend>Informasi Program Studi</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Kode Program Studi"
                              value={
                                 content?.kode_program_studi ? (
                                    <span className="font-mono font-medium">{content.kode_program_studi}</span>
                                 ) : undefined
                              }
                           />
                           <DetailItem label="Nama Program Studi" value={content?.nama_program_studi} />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Jenjang Pendidikan"
                              value={
                                 content?.nama_jenjang_pendidikan ? (
                                    <Badge variant="secondary">{content.nama_jenjang_pendidikan}</Badge>
                                 ) : undefined
                              }
                           />
                           <DetailItem
                              label="Status"
                              value={content?.status ? <Badge variant="outline">{content.status}</Badge> : undefined}
                           />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>

               <FieldSeparator className="my-6" />

               <FieldSet>
                  <FieldLegend>Perguruan Tinggi</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Kode Perguruan Tinggi"
                              value={
                                 content?.kode_perguruan_tinggi ? (
                                    <span className="font-mono font-medium">{content.kode_perguruan_tinggi}</span>
                                 ) : undefined
                              }
                           />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Nama Perguruan Tinggi" value={content?.nama_perguruan_tinggi} />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>
            </CardDetail>
         </Skeleton>
      </PageTransition>
   );
}
