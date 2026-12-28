import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { FieldDescription, FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { enumToLabel, formatNumber } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { ExternalLink, FileText, ListChecks, Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { endpoint, type SyaratSeleksiWithDetail } from "../../utils";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<SyaratSeleksiWithDetail>({
      endpoint,
      id,
   });

   const detail = content?.detail ?? [];
   const totalPoinDetail = detail.reduce((total, item) => total + (Number(item.poin) || 0), 0);

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="referensi_seleksi_syarat_seleksi_detail">
            <CardDetail
               title="Syarat Seleksi"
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
                  <FieldLegend>Informasi Syarat Seleksi</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Kode" value={<span className="font-mono font-medium">{content?.kode}</span>} />
                           <DetailItem label="Nama" value={content?.nama} />
                           <DetailItem label="Kelompok Syarat" value={content?.kelompok_syarat?.nama} />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Tipe Syarat"
                              value={
                                 content?.tipe_syarat ? <Badge variant="secondary">{enumToLabel(content.tipe_syarat)}</Badge> : undefined
                              }
                           />
                           <DetailItem label="Poin" value={<span className="tabular-nums">{formatNumber(content?.poin)}</span>} />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>

               <FieldSeparator className="my-6" />

               <FieldSet>
                  <FieldLegend>Berkas Template</FieldLegend>
                  {content?.link_file_template ? (
                     <a
                        href={content.link_file_template}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-fit max-w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                     >
                        <FileText className="size-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{content.file_template || "Berkas template"}</span>
                        <ExternalLink className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
                     </a>
                  ) : (
                     <FieldDescription>Belum ada berkas template yang diunggah.</FieldDescription>
                  )}
               </FieldSet>

               <FieldSeparator className="my-6" />

               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Detail Syarat</FieldLegend>
                     <FieldDescription>Rincian penilaian beserta poinnya.</FieldDescription>
                  </div>
                  {detail.length === 0 ? (
                     <Empty className="border border-dashed">
                        <EmptyHeader>
                           <EmptyMedia variant="icon">
                              <ListChecks />
                           </EmptyMedia>
                           <EmptyTitle>Belum ada detail</EmptyTitle>
                           <EmptyDescription>Tambahkan detail syarat melalui halaman ubah.</EmptyDescription>
                        </EmptyHeader>
                     </Empty>
                  ) : (
                     <div className="overflow-x-auto rounded-lg border border-border">
                        <Table>
                           <TableHeader>
                              <TableRow>
                                 <TableHead className="w-12 text-center">No</TableHead>
                                 <TableHead>Nama Detail</TableHead>
                                 <TableHead className="w-28 text-right">Poin</TableHead>
                              </TableRow>
                           </TableHeader>
                           <TableBody>
                              {detail.map((item, index) => (
                                 <TableRow key={item.id}>
                                    <TableCell className="text-center text-muted-foreground">{index + 1}</TableCell>
                                    <TableCell className="whitespace-normal">{item.nama}</TableCell>
                                    <TableCell className="text-right tabular-nums">{formatNumber(item.poin)}</TableCell>
                                 </TableRow>
                              ))}
                           </TableBody>
                           <TableFooter>
                              <TableRow>
                                 <TableCell colSpan={2} className="text-right font-medium">
                                    Total Poin Detail
                                 </TableCell>
                                 <TableCell className="text-right font-semibold tabular-nums">{formatNumber(totalPoinDetail)}</TableCell>
                              </TableRow>
                           </TableFooter>
                        </Table>
                     </div>
                  )}
               </FieldSet>
            </CardDetail>
         </Skeleton>
      </PageTransition>
   );
}
