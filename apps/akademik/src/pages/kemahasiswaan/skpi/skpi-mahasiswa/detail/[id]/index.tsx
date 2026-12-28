import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { endpoint, type DetailContent } from "../../utils";
import { lazy } from "react";
import { BoneSuspense } from "boneyard-js/react";

const SKPIKKNI = lazy(() => import("./component/skpi-kkni"));
const PemegangSKPI = lazy(() => import("./component/pemegang-skpi"));
const Penyelenggara = lazy(() => import("./component/penyelenggara"));
const Kualifikasi = lazy(() => import("./component/kualifikasi"));
const InformasiTambahan = lazy(() => import("./component/informasi-tambahan"));
const KKNI = lazy(() => import("./component/kkni"));

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<DetailContent>({
      id,
      endpoint,
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardDetail title="SKPI Mahasiswa" endpoint={endpoint}>
         <BoneSuspense name="kemahasiswaan_skpi_skpi_mahasiswa_detail_skpi_kkni">
            <SKPIKKNI content={content} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="kemahasiswaan_skpi_skpi_mahasiswa_detail_pemegang_skpi">
            <PemegangSKPI content={content} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="kemahasiswaan_skpi_skpi_mahasiswa_detail_penyelenggara">
            <Penyelenggara content={content} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="kemahasiswaan_skpi_skpi_mahasiswa_detail_kualifikasi">
            <Kualifikasi content={content} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="kemahasiswaan_skpi_skpi_mahasiswa_detail_informasi_tambahan">
            <InformasiTambahan content={content} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="kemahasiswaan_skpi_skpi_mahasiswa_detail_kkni">
            <KKNI content={content} />
         </BoneSuspense>
      </CardDetail>
   );
}
