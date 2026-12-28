import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Sekolah } from "@/lib/types/sekolah";
import { Skeleton } from "boneyard-js/react";
import { ExternalLink, Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { endpoint } from "../../utils";

/** Website tanpa skema (mis. "sman1.sch.id") tetap dibuka sebagai tautan https. */
const toHref = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<Sekolah>({
      endpoint,
      id,
   });

   const kecamatan = content?.wilayah;
   const kabupatenKota = kecamatan?.wilayah;
   const provinsi = kabupatenKota?.wilayah;

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="referensi_pendidikan_sekolah_detail">
            <CardDetail
               title="Sekolah"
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
                  <FieldLegend>Identitas Sekolah</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem label="NPSN" value={<span className="font-mono font-medium">{content?.npsn}</span>} />
                           <DetailItem label="Nama Sekolah" value={content?.nama} />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Jenis Sekolah"
                              value={
                                 content?.jenis_sekolah?.nama ? <Badge variant="secondary">{content.jenis_sekolah.nama}</Badge> : undefined
                              }
                           />
                           <DetailItem
                              label="Akreditasi"
                              value={content?.akreditasi ? <Badge variant="outline">{content.akreditasi}</Badge> : undefined}
                           />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>

               <FieldSeparator className="my-6" />

               <FieldSet>
                  <FieldLegend>Alamat</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Alamat" value={content?.alamat} />
                           <DetailItem
                              label="RT / RW"
                              value={content?.rt || content?.rw ? `${content?.rt || "-"} / ${content?.rw || "-"}` : undefined}
                           />
                           <DetailItem
                              label="Kode Pos"
                              value={content?.kode_pos ? <span className="tabular-nums">{String(content.kode_pos)}</span> : undefined}
                           />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Kecamatan" value={kecamatan?.nama} />
                           <DetailItem label="Kabupaten / Kota" value={kabupatenKota?.nama} />
                           <DetailItem label="Provinsi" value={provinsi?.nama} />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>

               <FieldSeparator className="my-6" />

               <FieldSet>
                  <FieldLegend>Kontak</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Telepon" value={content?.telepon} />
                           <DetailItem
                              label="Email"
                              value={
                                 content?.email ? (
                                    <a href={`mailto:${content.email}`} className="text-primary underline-offset-4 hover:underline">
                                       {content.email}
                                    </a>
                                 ) : undefined
                              }
                           />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Website"
                              value={
                                 content?.website ? (
                                    <a
                                       href={toHref(content.website)}
                                       target="_blank"
                                       rel="noopener noreferrer"
                                       className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                                    >
                                       <span className="truncate">{content.website}</span>
                                       <ExternalLink className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
                                    </a>
                                 ) : undefined
                              }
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
