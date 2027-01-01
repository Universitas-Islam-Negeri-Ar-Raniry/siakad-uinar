import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useGetQuery } from "@/hooks/use-get-query";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { AturanTugasAkhir } from "@/lib/types/aturan_tugas_akhir";
import type { LampiranSyaratUjianTa } from "@/lib/types/lampiran_syarat_ujian_ta";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { TriangleAlert } from "lucide-react";
import { syaratBelumValid } from "../../../../syarat";
import { endpoint } from "../../../../utils";

/** Hanya mengingatkan; jadwal tetap bisa disimpan. */
export default function PeringatanSyarat({ contentDetail }: Readonly<{ contentDetail: TugasAkhir }>) {
   const params = { id_tugas_akhir: String(contentDetail.id) };
   const { content: aturan, isLoading: isLoadingSyarat } = useGetQueryDetail<AturanTugasAkhir>({
      endpoint: `${endpoint}/syarat-ujian/syarat-tugas-akhir`,
      params,
   });
   const { results: lampiran, isLoading: isLoadingLampiran } = useGetQuery<LampiranSyaratUjianTa>({
      endpoint: `${endpoint}/syarat-ujian/lampiran`,
      usePagination: false,
      params,
   });

   if (isLoadingSyarat || isLoadingLampiran) return null;

   const belum = syaratBelumValid(
      aturan?.tahap_aturan_tugas_akhir ?? [],
      lampiran,
      Number(contentDetail.tahap_aturan_tugas_akhir?.urutan ?? 0),
   );

   if (belum.length === 0) return null;

   return (
      <Alert className="mt-4 border-amber-300 bg-amber-50 text-amber-900">
         <TriangleAlert />
         <AlertTitle>{belum.length} syarat ujian belum valid</AlertTitle>
         <AlertDescription className="text-amber-900">{belum.join(", ")}. Jadwal tetap bisa disimpan.</AlertDescription>
      </Alert>
   );
}
