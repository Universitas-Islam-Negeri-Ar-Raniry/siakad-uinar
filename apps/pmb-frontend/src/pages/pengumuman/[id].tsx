import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageContainer from "@/components/layout/page-container";
import NotFound from "@/components/not-found";
import QueryError from "@/components/query-error";
import { usePengumuman } from "@/lib/api/pengumuman";
import { formatTanggal } from "@/lib/domain/format";
import { setPageSeo } from "@/lib/seo";

export default function PengumumanDetailPage() {
   const { id = "" } = useParams();
   const { data: item, isPending, isError, refetch } = usePengumuman(id);

   useEffect(() => {
      if (!item) return;
      setPageSeo(`${item.judul} | Pengumuman PMB UIN Ar-Raniry`, item.ringkasan || item.judul);
   }, [item]);

   if (isPending) {
      return (
         <PageContainer className="max-w-3xl space-y-4 py-10">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-40" />
         </PageContainer>
      );
   }
   if (isError) {
      return (
         <PageContainer className="py-10">
            <QueryError onRetry={() => refetch()} />
         </PageContainer>
      );
   }
   if (!item) {
      return (
         <NotFound
            title="Pengumuman tidak ditemukan"
            description="Pengumuman yang kamu cari tidak tersedia atau sudah dihapus."
            backTo="/pengumuman"
            backLabel="Lihat semua pengumuman"
         />
      );
   }

   return (
      <PageContainer className="max-w-3xl py-10">
         <Button asChild variant="link" className="mb-4 h-auto px-0">
            <Link to="/pengumuman">
               <ArrowLeftIcon data-icon="inline-start" aria-hidden />
               Semua pengumuman
            </Link>
         </Button>
         <article>
            <time dateTime={item.tanggal} className="text-sm text-muted-foreground">
               {formatTanggal(item.tanggal)}
            </time>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{item.judul}</h1>
            <div className="mt-6 whitespace-pre-line leading-relaxed">{item.isi}</div>
         </article>
      </PageContainer>
   );
}
