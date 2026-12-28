import type { JenisPertemuan } from "@/lib/types/jenis_pertemuan";
import { kelasKuliahFormDefaults, transformKelasKuliah, type KelasKuliahFormValues } from "@/lib/types/kelas_kuliah";
import { kelasKuliahJadwalFormDefaults, type KelasKuliahJadwalFormValues } from "@/lib/types/kelas_kuliah_jadwal";
import { kontrakKuliahFormDefaults, type KontrakKuliahFormValues } from "@/lib/types/kontrak_kuliah";
import type { KrsDetailFormValues } from "@/lib/types/krs_detail";
import type { LingkupKelas } from "@/lib/types/lingkup_kelas";
import type { MetodePembelajaran } from "@/lib/types/metode_pembelajaran";
import type { ModeKelas } from "@/lib/types/mode_kelas";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { RuangKuliah } from "@/lib/types/ruang_kuliah";
import type { SistemKuliah } from "@/lib/types/sistem_kuliah";
import type { SlotWaktu } from "@/lib/types/slot_waktu";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { omitKeys } from "@/lib/utils";
import {
   BarChart3,
   BookOpen,
   CalendarClock,
   CalendarDays,
   CalendarRange,
   ClipboardCheck,
   ClipboardList,
   FileText,
   GraduationCap,
   MessageSquareHeart,
   ScrollText,
   UserCheck,
   Users,
} from "lucide-react";

export const endpoint = "/perkuliahan/kelas/kelas-kuliah";

export const defaultValues = {
   ...omitKeys(kelasKuliahFormDefaults, ["id_matakuliah"]),
   id_matakuliah: { value: "", label: "", sks: "" },
   jadwal: {
      id_metode_pembelajaran: "",
      nip_dosen_pengajar: { value: "", label: "" },
   },
   roster: {
      ...omitKeys(kelasKuliahJadwalFormDefaults, ["id_ruang_kuliah"]),
      id_hari: "",
      id_ruang_kuliah: {
         value: "",
         label: "",
      },
   },
   sebaran_prodi: {
      checkall: false,
      items: [],
   },
};

export type FormValues = Partial<
   Omit<KelasKuliahFormValues, "id_matakuliah"> & {
      id_matakuliah: { value: string; label: string; sks: string };
   } & {
      jadwal: {
         id_metode_pembelajaran: string;
         nip_dosen_pengajar: { value: string; label: string };
      };
      roster: Omit<KelasKuliahJadwalFormValues, "id_ruang_kuliah"> & { id_ruang_kuliah: { value: string; label: string }; id_hari: string };
      sebaran_prodi: {
         checkall: boolean;
         items: { id_fakultas: boolean; id_prodi: string | null }[];
      };
   } & {
      nilai?: Record<
         string, // id_krs_detail
         Record<
            string, // id_rencana_evaluasi
            Record<
               string, // id_unsur_nilai
               string // nilai
            >
         >
      >;
   }
>;

export const transformPayload = (payload: FormValues) =>
   transformKelasKuliah({
      ...omitKeys(payload, ["id_matakuliah", "jadwal", "roster", "sebaran_prodi"]),
      id_matakuliah: payload.id_matakuliah?.value ?? "",
   });

export type FormOptions = {
   jenis_pertemuan: JenisPertemuan[];
   lingkup_kelas: LingkupKelas[];
   tahun_kurikulum: TahunKurikulum[];
   slot_waktu: SlotWaktu[];
   sistem_kuliah: SistemKuliah[];
   ruang_kuliah: RuangKuliah[];
   program_studi: ProgramStudi[];
   periode: Periode[];
   mode_kelas: ModeKelas[];
   metode_pembelajaran: MetodePembelajaran[];
};

export const tabsMenuForms = [
   { value: "jadwal", label: "Jadwal dan Dosen Pengajar", icon: CalendarClock },
   { value: "sebaran-prodi", label: "Sebaran Program Studi", icon: GraduationCap },
];

export const daftarHari = [
   { id: 1, nama: "Senin" },
   { id: 2, nama: "Selasa" },
   { id: 3, nama: "Rabu" },
   { id: 4, nama: "Kamis" },
   { id: 5, nama: "Jumat" },
   { id: 6, nama: "Sabtu" },
   { id: 7, nama: "Minggu" },
];

type Option = {
   value: string | number;
   label: string;
};

type FilterJamKeluarParams = {
   jamMasuk: string;
   sks: number;
   data: Option[];
};

export function filterJamKeluar({ jamMasuk, sks, data }: FilterJamKeluarParams): Option[] {
   if (!jamMasuk || !sks) {
      return [];
   }

   const [hour, minute] = jamMasuk.split(":").map(Number);

   const startMinutes = hour * 60 + minute;

   // 1 SKS = 50 menit
   const minimumEndMinutes = startMinutes + sks * 45;

   return data.filter((item) => {
      const [h, m] = item.label.split(":").map(Number);
      const slotMinutes = h * 60 + m;

      return slotMinutes >= minimumEndMinutes;
   });
}

export const detailSidebarTabsMenus = [
   {
      value: "detail-kelas",
      label: "Detail Kelas",
      icon: BookOpen,
      endpoint: `${endpoint}/detail-kelas`,
   },
   {
      value: "dosen-pengajar",
      label: "Dosen Pengajar",
      icon: UserCheck,
      endpoint: `${endpoint}/dosen-pengajar`,
   },
   {
      value: "peserta-kelas",
      label: "Peserta Kelas",
      icon: Users,
      endpoint: `${endpoint}/peserta-kelas`,
   },
   {
      value: "kontrak-kuliah",
      label: "Kontrak Kuliah",
      icon: FileText,
      endpoint: `${endpoint}/kontrak-kuliah`,
   },
   {
      value: "jadwal-perkuliahan",
      label: "Jadwal Perkuliahan",
      icon: CalendarDays,
      endpoint: `${endpoint}/jadwal-perkuliahan`,
   },
   {
      value: "presensi-kelas",
      label: "Presensi Kelas",
      icon: ClipboardCheck,
      endpoint: `${endpoint}/presensi-kelas`,
   },
   {
      value: "kesan-perkuliahan",
      label: "Kesan Perkuliahan",
      icon: MessageSquareHeart,
      endpoint: `${endpoint}/kesan-perkuliahan`,
   },
   {
      value: "jadwal-ujian",
      label: "Jadwal Ujian",
      icon: CalendarRange,
      endpoint: `${endpoint}/jadwal-ujian`,
   },
   {
      value: "nilai-perkuliahan",
      label: "Nilai Perkuliahan",
      icon: GraduationCap,
      endpoint: `${endpoint}/nilai-perkuliahan`,
   },
   {
      value: "rekap-kuesioner",
      label: "Rekap Kuesioner",
      icon: BarChart3,
      endpoint: `${endpoint}/rekap-kuesioner`,
   },
   {
      value: "rps",
      label: "RPS",
      icon: ScrollText,
      endpoint: `${endpoint}/rps`,
   },
   {
      value: "tugas-kuliah",
      label: "Tugas Kuliah",
      icon: ClipboardList,
      endpoint: `${endpoint}/tugas-kuliah`,
   },
];

export type DetailFormValues = Partial<KontrakKuliahFormValues> &
   Omit<Partial<KelasKuliahJadwalFormValues>, "id_ruang_kuliah"> & {
      dosen_pengajar?: { value: string; label: string };
      id_ruang_kuliah?: { value: string; label: string };
      nilai?: Array<
         KrsDetailFormValues & {
            nilai_detail: {
               id_krs_detail: string;
               id_rencana_evaluasi: string;
               id_unsur_nilai: string;
               bobot: number;
               nilai: string;
            }[];
         }
      >;
      nilai_angka?: Record<string, number | undefined>;
      nilai_huruf?: Record<string, string | undefined>;
      skala_nilai_kurikulum?: {
         bobot: number;
         nilai_bawah: number;
         nilai_atas: number;
         skala_nilai: {
            grade: string;
         };
      }[];
      id_tahun_kurikulum?: string;
      id_matakuliah?: string;
      sks?: string;
      id_periode?: string;
   };

export const detailDefaultValues = (tab: string) => {
   if (tab === "kontrak-kuliah") {
      return kontrakKuliahFormDefaults;
   } else if (tab === "jadwal-perkuliahan") {
      return {
         ...omitKeys(kelasKuliahJadwalFormDefaults, ["id_ruang_kuliah"]),
         dosen_pengajar: { value: "", label: "" },
         id_ruang_kuliah: { value: "", label: "" },
      };
   } else if (tab === "nilai-perkuliahan") {
      return {
         nilai: [],
         skala_nilai_kurikulum: [],
         id_tahun_kurikulum: "",
         id_matakuliah: "",
         sks: "",
         id_periode: "",
      };
   }
};

type SkalaNilai = {
   bobot: number;
   nilai_bawah: number;
   nilai_atas: number;
   skala_nilai: {
      grade: string;
   };
};

type HasilSkalaNilai = {
   bobot: number;
   grade: string;
};

export const getSkalaNilai = (nilai: number, skalaNilai: SkalaNilai[]): HasilSkalaNilai | null => {
   const result = skalaNilai.find((item) => nilai >= Number(item.nilai_bawah) && nilai <= Number(item.nilai_atas));

   if (!result) {
      return null;
   }

   return {
      bobot: Number(result.bobot),
      grade: result.skala_nilai.grade,
   };
};

export const isNilaiLulus = (bobot: number, minimalGrade: string, skalaNilai: SkalaNilai[]): boolean => {
   const minimal = skalaNilai.find((item) => item.skala_nilai.grade === minimalGrade);

   if (!minimal) {
      return false;
   }

   return bobot >= Number(minimal.bobot);
};

// uuid tetap metode_pembelajaran "Dosen Tunggal" (id lama 1).
export const ID_METODE_PEMBELAJARAN_DOSEN_TUNGGAL = "ae46e9f4-2b9d-4d86-9235-1a27c8a7351e";
