import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { RuangKuliah } from "@/lib/types/ruang_kuliah";
import { formatNumber } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { ArrowLeft, Pencil, RotateCw, SearchX, TriangleAlert, Users } from "lucide-react";
import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { endpoint, labelProgramStudi } from "../../utils";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading, error, refetch } = useGetQueryDetail<RuangKuliah>({
      endpoint,
      id,
   });

   const [isRetrying, setIsRetrying] = useState(false);

   const handleRetry = useCallback(async () => {
      setIsRetrying(true);

      try {
         await refetch();
      } finally {
         setIsRetrying(false);
      }
   }, [refetch]);

   if (!isLoading && error) {
      return (
         <PageTransition>
            <Empty className="w-full border">
               <EmptyHeader>
                  <EmptyMedia variant="icon">
                     <TriangleAlert className="text-destructive" />
                  </EmptyMedia>
                  <EmptyTitle>Gagal memuat data</EmptyTitle>
                  <EmptyDescription>
                     Terjadi kesalahan saat mengambil data ruang kuliah. Periksa koneksi Anda, lalu coba lagi.
                  </EmptyDescription>
               </EmptyHeader>
               <EmptyContent>
                  <div className="flex flex-wrap justify-center gap-2">
                     <Button onClick={handleRetry} disabled={isRetrying}>
                        {isRetrying ? <Spinner /> : <RotateCw />} Coba lagi
                     </Button>
                     <Button asChild variant="outline">
                        <Link to={endpoint}>
                           <ArrowLeft /> Kembali ke daftar
                        </Link>
                     </Button>
                  </div>
               </EmptyContent>
            </Empty>
         </PageTransition>
      );
   }

   // `useGetQueryDetail` mengubah `data: null` dari API menjadi objek kosong, sehingga dicek lewat `id`.
   if (!isLoading && !content?.id) {
      return (
         <PageTransition>
            <Empty className="w-full border">
               <EmptyHeader>
                  <EmptyMedia variant="icon">
                     <SearchX />
                  </EmptyMedia>
                  <EmptyTitle>Data tidak ditemukan</EmptyTitle>
                  <EmptyDescription>Ruang kuliah yang Anda cari tidak tersedia atau sudah dihapus.</EmptyDescription>
               </EmptyHeader>
               <EmptyContent>
                  <Button asChild variant="outline">
                     <Link to={endpoint}>
                        <ArrowLeft /> Kembali ke daftar
                     </Link>
                  </Button>
               </EmptyContent>
            </Empty>
         </PageTransition>
      );
   }

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="referensi_pelengkap_ruang_detail">
            <CardDetail
               title="Ruang Kuliah"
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
                  <FieldLegend>Identitas Ruang</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Kode Ruang" value={<span className="font-mono font-medium">{content?.kode}</span>} />
                           <DetailItem label="Nama Ruang" value={content?.nama} />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Kapasitas"
                              value={
                                 content?.kapasitas !== undefined && content?.kapasitas !== null ? (
                                    <Badge variant="outline" className="gap-1">
                                       <Users className="size-3" aria-hidden="true" />
                                       <span className="tabular-nums">{formatNumber(content.kapasitas)}</span> orang
                                    </Badge>
                                 ) : undefined
                              }
                           />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>

               <FieldSeparator className="my-6" />

               <FieldSet>
                  <FieldLegend>Penggunaan</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Fakultas" value={content?.fakultas?.nama ?? "Lintas fakultas"} />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem
                              label="Program Studi"
                              value={
                                 content?.program_studi ? (
                                    <Badge variant="secondary">{labelProgramStudi(content.program_studi)}</Badge>
                                 ) : (
                                    "Lintas program studi"
                                 )
                              }
                           />
                        </DetailList>
                        <DetailList col="12">
                           <DetailItem label="Keterangan" value={content?.keterangan} />
                        </DetailList>
                     </div>
                  </FieldGroup>
               </FieldSet>
            </CardDetail>
         </Skeleton>
      </PageTransition>
   );
}
