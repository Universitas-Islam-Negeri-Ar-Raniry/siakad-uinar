import { Badge } from "@/components/ui/badge";
import type { StatusProposalTugasAkhir } from "@/lib/types/status_proposal_tugas_akhir";
import type { StatusTugasAkhir } from "@/lib/types/status_tugas_akhir";

/** Badge status tugas akhir dan proposal; warnanya sama dengan aplikasi akademik. */
export function StatusBadge({ status }: Readonly<{ status?: StatusTugasAkhir | StatusProposalTugasAkhir | null }>) {
   switch (status) {
      case "DIAJUKAN":
         return <Badge className="border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100">diajukan</Badge>;
      case "AKTIF":
         return <Badge className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">aktif</Badge>;
      case "SELESAI":
         return <Badge className="border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100">selesai</Badge>;
      case "REVISI":
         return <Badge className="border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-100">revisi</Badge>;
      case "DITOLAK":
         return <Badge variant="destructive">ditolak</Badge>;
      case "TIDAK_AKTIF":
         return <Badge variant="outline">tidak aktif</Badge>;
      default:
         return null;
   }
}
