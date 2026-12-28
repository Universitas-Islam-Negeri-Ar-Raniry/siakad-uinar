import {
   Ban,
   BadgeCheck,
   CalendarClock,
   CircleCheck,
   ClipboardPen,
   ClipboardList,
   FileCheck,
   FilePen,
   FileSearch,
   FileWarning,
   FileX,
   GraduationCap,
   Hourglass,
   Phone,
   ReceiptText,
   UserCheck,
   UserX,
   Wallet,
   type LucideIcon,
} from "lucide-react";
import type { ParamsPeminat, TabOds } from "../utils";

export type RingkasanOds = Record<
   | "belum_dihubungi"
   | "sudah_dihubungi"
   | "siap_didaftarkan"
   | "sudah_didaftarkan"
   | "belum_bayar_formulir"
   | "akun_belum_aktif"
   | "belum_finalisasi"
   | "perlu_verifikasi"
   | "menunggu_perbaikan"
   | "berkas_ditolak"
   | "perlu_dijadwalkan"
   | "perlu_dinilai"
   | "perlu_diluluskan"
   | "tidak_lulus"
   | "menunggu_pengumuman"
   | "belum_bayar_daftar_ulang"
   | "sudah_daftar_ulang",
   number
>;

export type Kartu = {
   /** `null` = datanya belum ada di sistem; kartu tampil tanpa angka. */
   kunci: keyof RingkasanOds | null;
   label: string;
   keterangan: string;
   Ikon: LucideIcon;
   warna: string;
   tab: TabOds;
   /** Filter tabel calon peminat yang dipasang saat kartu diklik. */
   filter?: Partial<ParamsPeminat>;
};

const ABU = "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
const BIRU = "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300";
const HIJAU = "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300";
const HIJAU_TUA = "bg-green-200 text-green-900 dark:bg-green-900 dark:text-green-200";
const AMBER = "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
const KUNING = "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300";
const ORANYE = "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300";
const MERAH = "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";
const MERAH_TUA = "bg-red-200 text-red-900 dark:bg-red-900 dark:text-red-200";
const UNGU = "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300";
const BIRU_MUDA = "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300";
const TOSCA = "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300";

export const GRUP_KARTU: { judul: string; kartu: Kartu[] }[] = [
   {
      judul: "Status Kontak",
      kartu: [
         {
            kunci: "belum_dihubungi",
            label: "Belum Dihubungi",
            keterangan: "Calon peminat yang belum ditandai sudah dihubungi.",
            Ikon: Phone,
            warna: ABU,
            tab: "peminat",
            filter: { sudah_dihubungi: "TIDAK" },
         },
         {
            kunci: "sudah_dihubungi",
            label: "Sudah Dihubungi",
            keterangan: "Calon peminat yang sudah ditandai dihubungi.",
            Ikon: CircleCheck,
            warna: BIRU,
            tab: "peminat",
            filter: { sudah_dihubungi: "IYA" },
         },
      ],
   },
   {
      judul: "Status Pendaftaran",
      kartu: [
         {
            kunci: "siap_didaftarkan",
            label: "Siap Didaftarkan",
            keterangan: "Data dan berkas pendaftar sudah lengkap, tinggal finalisasi.",
            Ikon: FileCheck,
            warna: HIJAU,
            tab: "pendaftar",
         },
         {
            kunci: "sudah_didaftarkan",
            label: "Sudah Didaftarkan",
            keterangan: "Akun aktif dan formulir sudah dibayar, termasuk yang berkasnya sudah diverifikasi.",
            Ikon: UserCheck,
            warna: HIJAU_TUA,
            tab: "pendaftar",
         },
         {
            kunci: "belum_bayar_formulir",
            label: "Belum Bayar Formulir",
            keterangan: "Akun aktif, formulir belum dibayar.",
            Ikon: Wallet,
            warna: AMBER,
            tab: "peminat",
            filter: { status_akun: "BELUM_BAYAR" },
         },
         {
            kunci: "akun_belum_aktif",
            label: "Akun Belum Aktif",
            keterangan: "Status pendaftar nonaktif.",
            Ikon: UserX,
            warna: ABU,
            tab: "peminat",
            filter: { status_akun: "BELUM_AKTIF" },
         },
         {
            kunci: "belum_finalisasi",
            label: "Belum Finalisasi",
            keterangan: "Sudah bayar formulir, data belum difinalisasi.",
            Ikon: FilePen,
            warna: ABU,
            tab: "pendaftar",
         },
         {
            kunci: "perlu_verifikasi",
            label: "Perlu Verifikasi",
            keterangan: "Ada berkas atau pas foto yang menunggu diperiksa.",
            Ikon: FileSearch,
            warna: ORANYE,
            tab: "pendaftar",
         },
         {
            kunci: "menunggu_perbaikan",
            label: "Menunggu Perbaikan",
            keterangan: "Berkas wajib atau pas foto belum ada atau tidak valid.",
            Ikon: FileWarning,
            warna: KUNING,
            tab: "pendaftar",
         },
         {
            kunci: "berkas_ditolak",
            label: "Berkas Ditolak",
            keterangan: "Punya berkas atau pas foto yang dinyatakan tidak valid.",
            Ikon: FileX,
            warna: MERAH,
            tab: "pendaftar",
         },
      ],
   },
   {
      judul: "Status Seleksi",
      kartu: [
         {
            kunci: "perlu_dijadwalkan",
            label: "Perlu Dijadwalkan",
            keterangan: "Berkas terverifikasi, jadwal seleksi jenis programnya belum diatur.",
            Ikon: CalendarClock,
            warna: UNGU,
            tab: "peserta-seleksi",
         },
         {
            kunci: "perlu_dinilai",
            label: "Perlu Dinilai",
            keterangan: "Kehadiran atau nilai seleksi belum lengkap.",
            Ikon: ClipboardPen,
            warna: BIRU_MUDA,
            tab: "peserta-seleksi",
         },
         {
            kunci: "perlu_diluluskan",
            label: "Perlu Diluluskan",
            keterangan: "Nilai sudah lengkap, kelulusan belum ditetapkan.",
            Ikon: BadgeCheck,
            warna: TOSCA,
            tab: "peserta-seleksi",
         },
         {
            kunci: "tidak_lulus",
            label: "Tidak Lulus Seleksi",
            keterangan: "Tidak diterima dan hasilnya sudah diumumkan.",
            Ikon: Ban,
            warna: MERAH_TUA,
            tab: "peserta-seleksi",
         },
         {
            kunci: "menunggu_pengumuman",
            label: "Menunggu Pengumuman",
            keterangan: "Kelulusan sudah ditetapkan, belum diumumkan.",
            Ikon: Hourglass,
            warna: BIRU,
            tab: "peserta-seleksi",
         },
         {
            kunci: "belum_bayar_daftar_ulang",
            label: "Belum Bayar",
            keterangan: "Sudah konfirmasi daftar ulang, belum lunas.",
            Ikon: ReceiptText,
            warna: AMBER,
            tab: "daftar-ulang",
         },
         {
            kunci: null,
            label: "Perlu Verifikasi",
            keterangan: "Belum tersedia: unggah berkas daftar ulang belum dibuka di portal pendaftar.",
            Ikon: ClipboardList,
            warna: ORANYE,
            tab: "daftar-ulang",
         },
         {
            kunci: "sudah_daftar_ulang",
            label: "Sudah Daftar Ulang",
            keterangan: "Daftar ulang sudah lunas.",
            Ikon: GraduationCap,
            warna: HIJAU,
            tab: "daftar-ulang",
         },
      ],
   },
];
