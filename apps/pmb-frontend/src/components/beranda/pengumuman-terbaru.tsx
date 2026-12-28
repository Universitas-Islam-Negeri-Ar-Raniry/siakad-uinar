import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import PageContainer from "@/components/layout/page-container";
import SectionHeading from "@/components/section-heading";
import PengumumanCard from "@/components/pengumuman-card";
import EmptyState from "@/components/empty-state";
import QueryError from "@/components/query-error";
import CardGridSkeleton from "@/components/card-grid-skeleton";
import { usePengumumanList } from "@/lib/api/pengumuman";

export default function PengumumanTerbaru() {
   const { data = [], isPending, isError, refetch } = usePengumumanList(3);

   return (
      <section className="py-14">
         <PageContainer>
            <SectionHeading
               title="Informasi terbaru"
               action={
                  <Button asChild variant="link" className="px-0">
                     <Link to="/pengumuman">Lihat semua pengumuman</Link>
                  </Button>
               }
            />
            {isPending ? (
               <CardGridSkeleton count={3} />
            ) : isError ? (
               <QueryError onRetry={() => refetch()} />
            ) : data.length === 0 ? (
               <EmptyState title="Belum ada pengumuman" />
            ) : (
               <div className="grid gap-4 md:grid-cols-3">
                  {data.map((item) => (
                     <PengumumanCard key={item.id} item={item} />
                  ))}
               </div>
            )}
         </PageContainer>
      </section>
   );
}
