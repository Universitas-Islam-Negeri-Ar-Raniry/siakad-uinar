import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import PengumumanCard from "@/components/pengumuman-card";
import EmptyState from "@/components/empty-state";
import QueryError from "@/components/query-error";
import CardGridSkeleton from "@/components/card-grid-skeleton";
import { usePengumumanList } from "@/lib/api/pengumuman";

export default function PengumumanPage() {
   const { data = [], isPending, isError, refetch } = usePengumumanList();
   return (
      <>
         <PageHeader title="Pengumuman" description="Informasi terbaru seputar penerimaan mahasiswa baru." />
         <PageContainer className="py-10">
            {isPending ? (
               <CardGridSkeleton count={4} />
            ) : isError ? (
               <QueryError onRetry={() => refetch()} />
            ) : data.length === 0 ? (
               <EmptyState title="Belum ada pengumuman" />
            ) : (
               <div className="grid gap-4 md:grid-cols-2">
                  {data.map((item) => (
                     <PengumumanCard key={item.id} item={item} />
                  ))}
               </div>
            )}
         </PageContainer>
      </>
   );
}
