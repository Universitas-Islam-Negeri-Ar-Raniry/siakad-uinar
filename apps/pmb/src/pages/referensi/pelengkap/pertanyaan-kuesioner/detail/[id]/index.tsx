import CardDetail from "@/components/card-detail";
import { PageTransition } from "@/components/page-transition";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { jenis_pertanyaan_pmb } from "@/lib/types/jenis_pertanyaan_pmb";
import type { KuesionerPmb } from "@/lib/types/kuesioner_pmb";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { ArrowLeft, RotateCw, SearchX, TriangleAlert } from "lucide-react";
import { lazy, useCallback, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
   DETAIL_TABS_MENUS,
   endpoint,
   getDetailTabFromHash,
   jawabanDefaultValues,
   jawabanEndpoint,
   transformJawabanPayload,
} from "../../utils";
import CardActions from "./card-actions";

const DataPertanyaan = lazy(() => import("./data-pertanyaan"));
const TabJawaban = lazy(() => import("./jawaban"));

export default function Index() {
   const { id } = useParams();
   const location = useLocation();
   const navigate = useNavigate();
   const tabActive = getDetailTabFromHash(location.hash);

   const { content, isLoading, error, refetch } = useGetQueryDetail<KuesionerPmb>({
      endpoint,
      id,
   });

   /* Form pilihan jawaban ditampilkan di dalam tab Jawaban; `detailID` kosong berarti tambah data. */
   const [openForms, setOpenForms] = useState(false);
   const [detailID, setDetailID] = useState("");

   const form = useAppForm({
      defaultValues: jawabanDefaultValues,
      onSubmit: ({ value }) => {
         onSubmit(transformJawabanPayload(value, String(id)));
      },
   });

   const handleCloseForms = useCallback(() => {
      setOpenForms(false);
      setDetailID("");
      form.reset(jawabanDefaultValues);
   }, [form]);

   const { onSubmit, isPending } = useSubmitData({
      id: detailID || undefined,
      form,
      endpoint: jawabanEndpoint,
      redirect: false,
      refetchQuery: [[jawabanEndpoint]],
      onSuccessCallback: ({ success }) => {
         if (success) handleCloseForms();
      },
   });

   const handleSaveForms = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const handleOpenForms = (idPilihan = "") => {
      form.reset(jawabanDefaultValues);
      setDetailID(idPilihan);
      setOpenForms(true);
   };

   // `replace` agar pindah tab tidak menambah riwayat; tombol kembali tetap ke halaman sebelumnya.
   const handleTabChange = (value: string) => {
      handleCloseForms();
      navigate({ hash: value }, { replace: true });
   };

   const isPertanyaanTerbuka = content?.jenis_pertanyaan === jenis_pertanyaan_pmb.pertanyaan_terbuka;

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
                     Terjadi kesalahan saat mengambil data pertanyaan kuesioner. Periksa koneksi Anda, lalu coba lagi.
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
                  <EmptyDescription>Pertanyaan kuesioner yang Anda cari tidak tersedia atau sudah dihapus.</EmptyDescription>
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
         <Skeleton loading={isLoading} name="referensi_pelengkap_pertanyaan_kuesioner_detail">
            <CardDetail
               title="Pertanyaan Kuesioner"
               endpoint={endpoint}
               fullRedirect={!openForms}
               cardAction={
                  <CardActions
                     id={id}
                     tabActive={tabActive}
                     openForms={openForms}
                     isPending={isPending}
                     isPertanyaanTerbuka={isPertanyaanTerbuka}
                     onAdd={() => handleOpenForms()}
                     onCancel={handleCloseForms}
                     onSave={handleSaveForms}
                  />
               }
            >
               <Tabs value={tabActive} onValueChange={handleTabChange} orientation="vertical">
                  <TabsList>
                     {DETAIL_TABS_MENUS.map((item) => (
                        <TabsTrigger value={item.value} key={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  <TabsContent value="data-pertanyaan" className="p-2">
                     <BoneSuspense name="referensi_pelengkap_pertanyaan_kuesioner_detail_data_pertanyaan">
                        <DataPertanyaan content={content} />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent value="jawaban" className="p-2">
                     <BoneSuspense name="referensi_pelengkap_pertanyaan_kuesioner_detail_jawaban">
                        <TabJawaban
                           form={form}
                           id_pertanyaan_kuesioner={String(id)}
                           content={content}
                           isPertanyaanTerbuka={isPertanyaanTerbuka}
                           openForms={openForms}
                           detailID={detailID}
                           onEdit={(idPilihan) => handleOpenForms(idPilihan)}
                        />
                     </BoneSuspense>
                  </TabsContent>
               </Tabs>
            </CardDetail>
         </Skeleton>
      </PageTransition>
   );
}
