import { CalendarClockIcon, CheckCircle2Icon, ClockIcon, FileWarningIcon, GraduationCapIcon, WalletCardsIcon } from "lucide-react";
import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import WajibMasuk from "@/components/pendaftaran/wajib-masuk";
import FormAlert from "@/components/auth/form-alert";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { pesanGalat, useNotifikasiPortal, type NotifikasiPortal } from "@/lib/portal/api";

const labelJenis: Record<NotifikasiPortal["jenis"], { judul: string; ikon: typeof WalletCardsIcon }> = {
   pembayaran_formulir_dikonfirmasi: { judul: "Pembayaran formulir dikonfirmasi", ikon: WalletCardsIcon },
   berkas_perlu_perbaikan: { judul: "Berkas perlu diperbaiki", ikon: FileWarningIcon },
   jadwal_seleksi_diperbarui: { judul: "Jadwal seleksi diperbarui", ikon: CalendarClockIcon },
   hasil_seleksi_diumumkan: { judul: "Hasil seleksi diumumkan", ikon: GraduationCapIcon },
   daftar_ulang_dibuka: { judul: "Daftar ulang dibuka", ikon: CheckCircle2Icon },
};

function Notifikasi() {
   const query = useNotifikasiPortal();
   if (query.isPending) {
      return (
         <PageContainer className="space-y-3 py-8">
            {[1, 2, 3].map((item) => <Skeleton key={item} className="h-24 w-full rounded-2xl" />)}
         </PageContainer>
      );
   }
   if (query.isError) return <PageContainer className="py-8"><FormAlert message={pesanGalat(query.error)} /></PageContainer>;
   if (query.data.length === 0) {
      return (
         <PageContainer className="py-12 text-center">
            <ClockIcon className="mx-auto size-8 text-muted-foreground" aria-hidden />
            <h2 className="mt-3 font-semibold">Belum ada notifikasi</h2>
            <p className="mt-1 text-sm text-muted-foreground">Pembayaran, verifikasi berkas, jadwal, kelulusan, dan daftar ulang akan tampil di sini.</p>
         </PageContainer>
      );
   }

   return (
      <PageContainer className="space-y-3 py-8">
         {query.data.map((item) => {
            const { judul, ikon: Ikon } = labelJenis[item.jenis];
            return (
               <article key={item.id} className="flex items-start gap-3 rounded-2xl border p-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Ikon className="size-4" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                     <div className="flex flex-wrap items-start justify-between gap-2">
                        <h2 className="font-medium">{judul}</h2>
                        <Badge variant={item.status === "GAGAL" ? "destructive" : item.status === "TERKIRIM" ? "default" : "secondary"}>{item.status.toLowerCase()}</Badge>
                     </div>
                     <p className="mt-1 text-xs text-muted-foreground">{new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" }).format(new Date(item.dibuat_pada))}</p>
                  </div>
               </article>
            );
         })}
      </PageContainer>
   );
}

export default function NotifikasiPage() {
   return (
      <WajibMasuk>
         <PageHeader title="Notifikasi" description="Riwayat informasi penting selama proses penerimaan mahasiswa baru." />
         <Notifikasi />
      </WajibMasuk>
   );
}
