import { HalamanDetail } from "@/components/halaman-detail";
import { TabDetail } from "@/components/tab-detail";
import {
   BookOpen,
   CalendarClock,
   CalendarDays,
   ChartColumn,
   ClipboardList,
   FileText,
   GraduationCap,
   Handshake,
   User,
   UserCheck,
   Users,
} from "lucide-react";
import type { ComponentProps } from "react";
import { DetailKelas } from "./component/detail-kelas";
import { DosenPengajar } from "./component/dosen-pengajar";
import { JadwalPerkuliahan } from "./component/jadwal-perkuliahan";
import { JadwalUjian } from "./component/jadwal-ujian";
import { KontrakKuliah } from "./component/kontrak-kuliah";
import { NilaiPerkuliahan } from "./component/nilai-perkuliahan";
import { PesertaKelas } from "./component/peserta-kelas";
import { PresensiKelas } from "./component/presensi-kelas";
import { RekapKuesioner } from "./component/rekap-kuesioner";
import { Rps } from "./component/rps";
import { TugasKuliah } from "./component/tugas-kuliah";
import type { Kelas } from "./types";

const daftarTab = (kelas: Kelas): ComponentProps<typeof TabDetail>["tabs"] => [
   { value: "detail-kelas", label: "Detail Kelas", icon: BookOpen, isi: <DetailKelas kelas={kelas} /> },
   { value: "dosen-pengajar", label: "Dosen Pengajar", icon: User, isi: <DosenPengajar kelas={kelas} /> },
   {
      value: "peserta-kelas",
      label: "Peserta Kelas",
      icon: Users,
      isi: <PesertaKelas kelas={kelas} />,
   },
   { value: "kontrak-kuliah", label: "Kontrak Kuliah", icon: Handshake, isi: <KontrakKuliah kelas={kelas} /> },
   {
      value: "jadwal-perkuliahan",
      label: "Jadwal Perkuliahan",
      icon: CalendarDays,
      isi: <JadwalPerkuliahan kelas={kelas} />,
   },
   { value: "presensi-kelas", label: "Presensi Kelas", icon: UserCheck, isi: <PresensiKelas kelas={kelas} /> },
   {
      value: "jadwal-ujian",
      label: "Jadwal Ujian",
      icon: CalendarClock,
      isi: <JadwalUjian kelas={kelas} />,
   },
   { value: "nilai-perkuliahan", label: "Nilai Perkuliahan", icon: GraduationCap, isi: <NilaiPerkuliahan kelas={kelas} /> },
   { value: "rekap-kuesioner", label: "Rekap Kuesioner", icon: ChartColumn, isi: <RekapKuesioner kelas={kelas} /> },
   { value: "rps", label: "RPS", icon: FileText, isi: <Rps kelas={kelas} /> },
   { value: "tugas-kuliah", label: "Tugas Kuliah", icon: ClipboardList, isi: <TugasKuliah kelas={kelas} /> },
];

export default function Index() {
   return (
      <HalamanDetail<Kelas> endpoint="/perkuliahan/kelas-kuliah" name="perkuliahan_kelas_kuliah_detail" title="Kelas Kuliah">
         {(kelas) => <TabDetail label="Bagian detail kelas kuliah" tabs={daftarTab(kelas)} />}
      </HalamanDetail>
   );
}
