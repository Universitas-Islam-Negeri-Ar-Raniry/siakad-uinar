import { Link } from "react-router-dom";
import { CalendarXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageContainer from "@/components/layout/page-container";
import SectionHeading from "@/components/section-heading";
import PeriodeCard from "@/components/periode-card";
import EmptyState from "@/components/empty-state";
import QueryError from "@/components/query-error";
import CardGridSkeleton from "@/components/card-grid-skeleton";
import { usePeriodeList } from "@/lib/api/periode";

export default function JalurRingkas() {
   // usePeriodeList sudah hanya berisi periode berstatus AKTIF, tanpa saring tanggal.
   const { data = [], isPending, isError, refetch } = usePeriodeList();
   const tampil = data.slice(0, 3);

   return (
      <section className="py-14">
         <PageContainer>
            <SectionHeading
               title="Jalur pendaftaran"
               description="Jalur dari periode pendaftaran yang aktif."
               action={
                  <Button asChild variant="link" className="px-0">
                     <Link to="/jalur-seleksi">Lihat semua jalur</Link>
                  </Button>
               }
            />
            {isPending ? (
               <CardGridSkeleton count={3} />
            ) : isError ? (
               <QueryError onRetry={() => refetch()} />
            ) : tampil.length === 0 ? (
               <EmptyState
                  icon={<CalendarXIcon />}
                  title="Pendaftaran belum dibuka"
                  description="Pantau halaman ini untuk informasi jadwal pendaftaran berikutnya."
               />
            ) : (
               <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {tampil.map((p) => (
                     <PeriodeCard key={p.id} periode={p} />
                  ))}
               </div>
            )}
         </PageContainer>
      </section>
   );
}
