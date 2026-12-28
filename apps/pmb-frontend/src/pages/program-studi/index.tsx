import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import Pilihan from "@/components/pilihan";
import ProdiCard from "@/components/prodi-card";
import EmptyState from "@/components/empty-state";
import QueryError from "@/components/query-error";
import CardGridSkeleton from "@/components/card-grid-skeleton";
import { useProdiList } from "@/lib/api/prodi";
import { filterProdi, hitungPerJenjang, parseFilterProdi } from "@/lib/domain/prodi";
import { JENJANG, type FakultasPublik } from "@/lib/types";

const SEMUA = "semua";

export default function ProgramStudiPage() {
   const { data = [], isPending, isError, refetch } = useProdiList();
   const [params, setParams] = useSearchParams();
   const filter = parseFilterProdi(params);

   const fakultas = useMemo(() => {
      const map = new Map<string, FakultasPublik>();
      for (const p of data) map.set(p.fakultas.id, p.fakultas);
      return [...map.values()].sort((a, b) => a.nama.localeCompare(b.nama));
   }, [data]);

   const jumlah = hitungPerJenjang(data);
   const hasil = filterProdi(data, filter);

   const setParam = (key: string, value: string | null) => {
      setParams(
         (prev) => {
            const next = new URLSearchParams(prev);
            if (value === null || value === "" || value === SEMUA) next.delete(key);
            else next.set(key, value);
            return next;
         },
         { replace: true },
      );
   };

   return (
      <>
         <PageHeader
            title="Program Studi"
            description="Temukan program studi yang sesuai minat dan rencana kariermu. Saring berdasarkan jenjang, fakultas, atau cari nama prodi."
         />

         <PageContainer className="space-y-6 py-8">
            <div className="flex flex-col gap-4">
               <Tabs value={filter.jenjang ?? SEMUA} onValueChange={(v) => setParam("jenjang", v)}>
                  <TabsList className="h-auto max-w-full flex-wrap justify-start">
                     <TabsTrigger value={SEMUA}>Semua ({data.length})</TabsTrigger>
                     {JENJANG.map((j) => (
                        <TabsTrigger key={j} value={j}>
                           {j} ({jumlah[j]})
                        </TabsTrigger>
                     ))}
                  </TabsList>
               </Tabs>

               <div className="grid gap-3 sm:grid-cols-[1fr_16rem]">
                  <InputGroup>
                     <InputGroupAddon>
                        <SearchIcon aria-hidden />
                     </InputGroupAddon>
                     <InputGroupInput
                        type="search"
                        aria-label="Cari program studi"
                        placeholder="Cari nama program studi…"
                        value={params.get("q") ?? ""}
                        onChange={(e) => setParam("q", e.target.value)}
                     />
                  </InputGroup>
                  <Pilihan
                     label="Filter fakultas"
                     semua={{ value: SEMUA, label: "Semua fakultas" }}
                     items={fakultas.map((f) => ({ value: f.id, label: f.nama }))}
                     value={filter.idFakultas ?? SEMUA}
                     onChange={(v) => setParam("fakultas", v)}
                     placeholderCari="Cari fakultas…"
                  />
               </div>
            </div>

            {isPending ? (
               <CardGridSkeleton />
            ) : isError ? (
               <QueryError onRetry={() => refetch()} />
            ) : hasil.length === 0 ? (
               <EmptyState
                  title="Program studi tidak ditemukan"
                  description="Coba kata kunci lain atau hapus filter yang dipilih."
                  action={
                     <Button variant="outline" onClick={() => setParams({}, { replace: true })}>
                        Hapus filter
                     </Button>
                  }
               />
            ) : (
               <>
                  <p className="text-sm text-muted-foreground" aria-live="polite">
                     Menampilkan {hasil.length} program studi
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                     {hasil.map((p) => (
                        <ProdiCard key={p.id} prodi={p} />
                     ))}
                  </div>
               </>
            )}
         </PageContainer>
      </>
   );
}
