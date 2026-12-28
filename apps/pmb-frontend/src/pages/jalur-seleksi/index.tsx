import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import Pilihan from "@/components/pilihan";
import PeriodeCard from "@/components/periode-card";
import EmptyState from "@/components/empty-state";
import QueryError from "@/components/query-error";
import CardGridSkeleton from "@/components/card-grid-skeleton";
import { usePeriodeList } from "@/lib/api/periode";
import { filterPeriode, LABEL_STATUS, parseFilterPeriode } from "@/lib/domain/periode";
import { site } from "@/lib/content/site";
import { JENJANG, type StatusPeriode } from "@/lib/types";

const SEMUA = "semua";

export default function JalurSeleksiPage() {
   const { data = [], isPending, isError, refetch } = usePeriodeList();
   const [params, setParams] = useSearchParams();
   const filter = parseFilterPeriode(params);

   const jalur = useMemo(() => {
      const map = new Map<number, string>();
      for (const p of data) map.set(p.jalur.id, p.jalur.nama);
      return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
   }, [data]);

   const hasil = filterPeriode(data, filter);

   const setParam = (key: string, value: string) => {
      setParams(
         (prev) => {
            const next = new URLSearchParams(prev);
            if (value === SEMUA) next.delete(key);
            else next.set(key, value);
            return next;
         },
         { replace: true },
      );
   };

   const renderIsi = () => {
      if (isPending) return <CardGridSkeleton count={3} />;
      if (isError) return <QueryError onRetry={() => refetch()} />;
      if (data.length === 0) {
         return (
            <EmptyState
               icon={<CalendarXIcon />}
               title="Pendaftaran belum dibuka"
               description="Pantau halaman ini atau hubungi PMB untuk informasi jadwal."
               action={
                  <Button asChild>
                     <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer">
                        Hubungi PMB via WhatsApp
                     </a>
                  </Button>
               }
            />
         );
      }
      if (hasil.length === 0) {
         return (
            <EmptyState
               title="Tidak ada jalur yang cocok"
               description="Ubah atau hapus filter untuk melihat jalur lainnya."
               action={
                  <Button variant="outline" onClick={() => setParams({}, { replace: true })}>
                     Hapus filter
                  </Button>
               }
            />
         );
      }
      return (
         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hasil.map((p) => (
               <PeriodeCard key={p.id} periode={p} />
            ))}
         </div>
      );
   };

   return (
      <>
         <PageHeader
            title="Jalur Seleksi"
            description="Daftar jalur dan gelombang pendaftaran beserta jadwalnya. Pilih jalur yang sesuai untuk melihat program studi, biaya formulir, dan syaratnya."
         />
         <PageContainer className="space-y-6 py-8">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
               <Pilihan
                  label="Filter jalur"
                  semua={{ value: SEMUA, label: "Semua jalur" }}
                  items={jalur.map(([id, nama]) => ({ value: String(id), label: nama }))}
                  value={filter.idJalur ? String(filter.idJalur) : SEMUA}
                  onChange={(v) => setParam("jalur", v)}
                  placeholderCari="Cari jalur…"
               />
               <Select value={filter.jenjang ?? SEMUA} onValueChange={(v) => setParam("jenjang", v)}>
                  <SelectTrigger className="w-full" aria-label="Filter jenjang">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectItem value={SEMUA}>Semua jenjang</SelectItem>
                     {JENJANG.map((j) => (
                        <SelectItem key={j} value={j}>
                           {j}
                        </SelectItem>
                     ))}
                  </SelectContent>
               </Select>
               <Select value={filter.status ?? SEMUA} onValueChange={(v) => setParam("status", v)}>
                  <SelectTrigger className="w-full" aria-label="Filter status">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectItem value={SEMUA}>Semua status</SelectItem>
                     {(Object.keys(LABEL_STATUS) as StatusPeriode[]).map((s) => (
                        <SelectItem key={s} value={s}>
                           {LABEL_STATUS[s]}
                        </SelectItem>
                     ))}
                  </SelectContent>
               </Select>
               <Select value={filter.kip ? "1" : SEMUA} onValueChange={(v) => setParam("kip", v)}>
                  <SelectTrigger className="w-full" aria-label="Filter KIP Kuliah">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectItem value={SEMUA}>Semua KIP Kuliah</SelectItem>
                     <SelectItem value="1">Membuka KIP Kuliah</SelectItem>
                  </SelectContent>
               </Select>
               <Select value={filter.beasiswa ? "1" : SEMUA} onValueChange={(v) => setParam("beasiswa", v)}>
                  <SelectTrigger className="w-full" aria-label="Filter beasiswa">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectItem value={SEMUA}>Semua beasiswa</SelectItem>
                     <SelectItem value="1">Membuka beasiswa</SelectItem>
                  </SelectContent>
               </Select>
            </div>
            {renderIsi()}
         </PageContainer>
      </>
   );
}
