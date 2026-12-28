import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageContainer from "@/components/layout/page-container";
import SectionHeading from "@/components/section-heading";
import ProdiCard from "@/components/prodi-card";
import EmptyState from "@/components/empty-state";
import QueryError from "@/components/query-error";
import CardGridSkeleton from "@/components/card-grid-skeleton";
import { useProdiList } from "@/lib/api/prodi";
import { filterProdi, isJenjang } from "@/lib/domain/prodi";
import { JENJANG } from "@/lib/types";

const SEMUA = "semua";

export default function ProdiUnggulan() {
   const { data = [], isPending, isError, refetch } = useProdiList();
   const [tab, setTab] = useState<string>(SEMUA);
   const jenjang = isJenjang(tab) ? tab : undefined;
   const tampil = filterProdi(data, { jenjang }).slice(0, 6);
   const linkSemua = jenjang ? `/program-studi?jenjang=${jenjang}` : "/program-studi";

   return (
      <section className="bg-muted/40 py-14">
         <PageContainer>
            <SectionHeading title="Program studi" description="Pilih jenjang untuk melihat program studi yang tersedia." />
            <Tabs value={tab} onValueChange={setTab} className="mb-6">
               <TabsList className="h-auto max-w-full flex-wrap justify-start">
                  <TabsTrigger value={SEMUA}>Semua</TabsTrigger>
                  {JENJANG.map((j) => (
                     <TabsTrigger key={j} value={j}>
                        {j}
                     </TabsTrigger>
                  ))}
               </TabsList>
            </Tabs>
            {isPending ? (
               <CardGridSkeleton />
            ) : isError ? (
               <QueryError onRetry={() => refetch()} />
            ) : tampil.length === 0 ? (
               <EmptyState title="Belum ada program studi untuk jenjang ini" />
            ) : (
               <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {tampil.map((p) => (
                     <ProdiCard key={p.id} prodi={p} />
                  ))}
               </div>
            )}
            <div className="mt-8 text-center">
               <Button asChild variant="outline">
                  <Link to={linkSemua}>Lihat semua program studi</Link>
               </Button>
            </div>
         </PageContainer>
      </section>
   );
}
