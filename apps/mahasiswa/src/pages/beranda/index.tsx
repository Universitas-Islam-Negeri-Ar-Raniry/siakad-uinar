import { StatusKrsBadge } from "@/components/status-krs-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetQuery } from "@/hooks/use-get-query";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Pengumuman } from "@/lib/types/pengumuman";
import { useAuth } from "@/middleware/use-auth";
import { format } from "date-fns";
import { ArrowRight, Award, BookOpen, CalendarDays, FileText, Layers, TrendingUp, UserCheck } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import type { PengisianKrs } from "../akademik/pengisian-krs/utils";
import type { KartuHasilStudi } from "../hasil-studi/kartu-hasil-studi/utils";
import type { Transkrip } from "../hasil-studi/transkrip/utils";
import type { JadwalMingguIni } from "../jadwal/jadwal-minggu-ini/utils";
import type { KalenderAkademik, PeriodeKalender } from "../jadwal/kalender-akademik/utils";
import { AgendaAkademik } from "./component/agenda-akademik";
import { DaftarPengumuman } from "./component/daftar-pengumuman";
import { GrafikIps } from "./component/grafik-ips";
import { JadwalTerdekat } from "./component/jadwal-terdekat";
import { ListSkeleton, SectionCard } from "./component/section-card";
import { StatCard } from "./component/stat-card";
import {
   endpointJadwalMingguIni,
   endpointKalenderAkademik,
   endpointKartuHasilStudi,
   endpointPengisianKrs,
   endpointPengumuman,
   endpointTranskrip,
   formatIndeks,
   getAgendaTerdekat,
   getIpkTerakhir,
   getIpsPerSemester,
   getJadwalTerdekat,
   JUMLAH_PENGUMUMAN,
} from "./utils";

export default function Index() {
   const { user } = useAuth();
   const hariIni = format(new Date(), "yyyy-MM-dd");

   // Endpoint dan parameter sama dengan halaman masing-masing, sehingga cache React Query dipakai bersama.
   const krs = useGetQueryDetail<PengisianKrs>({ endpoint: endpointPengisianKrs, forceEnable: true });
   const transkrip = useGetQueryDetail<Transkrip>({ endpoint: endpointTranskrip, forceEnable: true });
   const khs = useGetQuery<KartuHasilStudi>({ endpoint: endpointKartuHasilStudi, usePagination: false });
   const jadwal = useGetQueryDetail<JadwalMingguIni>({ endpoint: endpointJadwalMingguIni, forceEnable: true });
   const pengumuman = useGetQuery<Pengumuman>({
      endpoint: endpointPengumuman,
      params: { limit: String(JUMLAH_PENGUMUMAN), page: "0" },
      usePagination: false,
   });
   const periodeKalender = useGetQuery<PeriodeKalender>({ endpoint: `${endpointKalenderAkademik}/options`, usePagination: false });

   const periodeAktif = periodeKalender.results.find((item) => item.status === "AKTIF") ?? periodeKalender.results[0];
   const kalender = useGetQuery<KalenderAkademik>({
      endpoint: endpointKalenderAkademik,
      params: { id_periode: periodeAktif ? String(periodeAktif.id_periode) : "" },
      usePagination: false,
      enabled: !!periodeAktif,
   });

   const ipsPerSemester = useMemo(() => getIpsPerSemester(khs.results), [khs.results]);
   const ipsTerakhir = ipsPerSemester.at(-1);
   const ipk = useMemo(() => getIpkTerakhir(khs.results), [khs.results]);
   const jadwalTerdekat = useMemo(() => getJadwalTerdekat(jadwal.content.jadwal ?? [], hariIni), [jadwal.content.jadwal, hariIni]);
   const agendaTerdekat = useMemo(() => getAgendaTerdekat(kalender.results, hariIni), [kalender.results, hariIni]);

   const {
      periode,
      status_semester: statusSemester,
      krs: dataKrs,
      kelas,
      total_sks: totalSksKrs,
      bisa_diubah: krsBisaDiubah,
   } = krs.content;
   const ringkasan = transkrip.content.ringkasan;

   return (
      <div className="flex w-full flex-col gap-6 py-2">
         <section className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
               {krs.isLoading ? (
                  <Skeleton className="h-4 w-48" />
               ) : (
                  periode && <p className="text-muted-foreground text-[13px]">Periode {periode.nama}</p>
               )}
               <h1 className="text-2xl leading-tight font-semibold tracking-tight sm:text-[28px]">Selamat datang, {user.name}</h1>
            </div>
            <div className="flex flex-wrap gap-2">
               <Button asChild variant="outline" size="lg">
                  <Link to="/hasil-studi/kartu-hasil-studi">
                     <FileText data-icon="inline-start" />
                     Kartu Hasil Studi
                  </Link>
               </Button>
               <Button asChild size="lg">
                  <Link to="/jadwal/jadwal-minggu-ini">
                     <CalendarDays data-icon="inline-start" />
                     Jadwal Minggu Ini
                  </Link>
               </Button>
            </div>
         </section>

         {krsBisaDiubah && periode && (
            <section aria-label="Pemberitahuan KRS" className="bg-muted flex flex-wrap items-center gap-4 rounded-4xl px-5 py-4">
               <span className="bg-background flex size-10 shrink-0 items-center justify-center rounded-full">
                  <CalendarDays className="size-4.5" aria-hidden="true" />
               </span>
               <div className="flex flex-[1_1_320px] flex-col gap-0.5">
                  <p className="font-semibold">Pengisian KRS periode {periode.nama} sedang dibuka</p>
                  <p className="text-muted-foreground text-[13px]">
                     {dataKrs?.status
                        ? "KRS Anda masih dapat diubah sampai disetujui pembimbing akademik."
                        : "Anda belum mengisi KRS. Konsultasikan rencana studi dengan pembimbing akademik sebelum mengajukan."}
                  </p>
               </div>
               <Button asChild size="lg">
                  <Link to={endpointPengisianKrs}>
                     {dataKrs?.status ? "Lihat KRS" : "Isi KRS"}
                     <ArrowRight data-icon="inline-end" />
                  </Link>
               </Button>
            </section>
         )}

         <section aria-label="Ringkasan studi" className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
            <StatCard
               label="IP Kumulatif"
               icon={Award}
               loading={khs.isLoading || (ipk === null && transkrip.isLoading)}
               value={formatIndeks(ipk ?? ringkasan?.ipk)}
               suffix="/ 4,00"
               footer={
                  ipsTerakhir && (
                     <span className="inline-flex items-center gap-1">
                        <TrendingUp className="size-3.5" aria-hidden="true" />
                        IPS terakhir {formatIndeks(ipsTerakhir.ips)}
                     </span>
                  )
               }
            />
            <StatCard
               label="SKS Lulus"
               icon={Layers}
               loading={transkrip.isLoading}
               value={ringkasan?.sks_lulus ?? 0}
               suffix="SKS"
               footer="Mata kuliah lulus pada transkrip"
            />
            <StatCard
               label="SKS Semester Ini"
               icon={BookOpen}
               loading={krs.isLoading}
               value={totalSksKrs ?? 0}
               suffix={`SKS · ${kelas?.length ?? 0} mata kuliah`}
               footer={dataKrs?.status ? <StatusKrsBadge status={dataKrs.status} /> : "KRS belum diisi"}
            />
            <StatCard
               label="Status Mahasiswa"
               icon={UserCheck}
               loading={krs.isLoading}
               value={statusSemester?.nama_status_mahasiswa ?? "-"}
               footer={statusSemester?.semester ? `Semester ${statusSemester.semester}` : undefined}
            />
         </section>

         <div className="flex flex-wrap items-stretch gap-4">
            <SectionCard
               title="Jadwal Kuliah Terdekat"
               description="Sisa jadwal minggu ini"
               linkTo={endpointJadwalMingguIni}
               linkLabel="Semua jadwal"
               className="flex-[2_1_520px]"
            >
               {jadwal.isLoading ? <ListSkeleton /> : <JadwalTerdekat jadwal={jadwalTerdekat} hariIni={hariIni} />}
            </SectionCard>
            <SectionCard
               title="Indeks Prestasi per Semester"
               description={ipsPerSemester.length > 0 ? `${ipsPerSemester.length} semester terakhir` : undefined}
               linkTo={endpointTranskrip}
               linkLabel="Transkrip"
               className="flex-[1_1_300px]"
            >
               {khs.isLoading ? <Skeleton className="h-48 w-full" /> : <GrafikIps data={ipsPerSemester} />}
            </SectionCard>
         </div>

         <div className="flex flex-wrap items-stretch gap-4">
            <SectionCard title="Pengumuman" linkTo={endpointPengumuman} linkLabel="Semua pengumuman" className="flex-[2_1_520px]">
               {pengumuman.isLoading ? <ListSkeleton /> : <DaftarPengumuman data={pengumuman.results} />}
            </SectionCard>
            <SectionCard
               title="Kalender Akademik"
               description={periodeAktif ? `Agenda terdekat · ${periodeAktif.nama}` : "Agenda terdekat"}
               linkTo={endpointKalenderAkademik}
               linkLabel="Kalender"
               className="flex-[1_1_300px]"
            >
               {periodeKalender.isLoading || kalender.isLoading ? (
                  <ListSkeleton rows={4} />
               ) : (
                  <AgendaAkademik data={agendaTerdekat} hariIni={hariIni} />
               )}
            </SectionCard>
         </div>
      </div>
   );
}
