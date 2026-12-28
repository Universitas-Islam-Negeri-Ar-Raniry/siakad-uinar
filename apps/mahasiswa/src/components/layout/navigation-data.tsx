import { BookOpenIcon, CalendarDaysIcon, GraduationCapIcon, HouseIcon, RocketIcon, ScrollTextIcon } from "lucide-react";

export type NavItem = {
   title: string;
   url: string;
   icon?: React.ReactNode;
   isActive?: boolean;
   items?: Array<NavItem>;
};

export const navMainItems: Array<NavItem> = [
   {
      title: "beranda",
      url: "/beranda",
      icon: <HouseIcon />,
      isActive: false,
   },
   {
      title: "jadwal",
      url: "/jadwal",
      icon: <CalendarDaysIcon />,
      isActive: false,
      items: [
         { title: "pengumuman", url: "/jadwal/pengumuman" },
         { title: "kalender akademik", url: "/jadwal/kalender-akademik" },
         { title: "jadwal minggu ini", url: "/jadwal/jadwal-minggu-ini" },
         { title: "jadwal semester", url: "/jadwal/jadwal-semester" },
      ],
   },
   {
      title: "akademik",
      url: "/akademik",
      icon: <BookOpenIcon />,
      isActive: false,
      items: [
         { title: "pengisian KRS", url: "/akademik/pengisian-krs" },
         { title: "riwayat KRS", url: "/akademik/riwayat-krs" },
         { title: "kurikulum mahasiswa", url: "/akademik/kurikulum-mahasiswa" },
         { title: "mengulang", url: "/akademik/mengulang" },
         { title: "nilai mahasiswa", url: "/akademik/nilai-mahasiswa" },
         { title: "aktivitas & prestasi", url: "/akademik/aktivitas-dan-prestasi" },
         { title: "pengajuan surat", url: "/akademik/pengajuan-surat" },
      ],
   },
   {
      title: "tingkat akhir",
      url: "/tingkat-akhir",
      icon: <GraduationCapIcon />,
      isActive: false,
      items: [
         { title: "konsultasi", url: "/tingkat-akhir/konsultasi" },
         { title: "kegiatan pendukung", url: "/tingkat-akhir/kegiatan-pendukung" },
         { title: "daftar proposal", url: "/tingkat-akhir/daftar-proposal" },
         { title: "daftar tugas akhir", url: "/tingkat-akhir/daftar-tugas-akhir" },
         { title: "pengajuan yudisium", url: "/tingkat-akhir/pengajuan-yudisium" },
         { title: "pengajuan wisuda", url: "/tingkat-akhir/pengajuan-wisuda" },
      ],
   },
   {
      title: "hasil studi",
      url: "/hasil-studi",
      icon: <ScrollTextIcon />,
      isActive: false,
      items: [
         { title: "kartu hasil studi", url: "/hasil-studi/kartu-hasil-studi" },
         { title: "transkrip", url: "/hasil-studi/transkrip" },
      ],
   },
   {
      title: "kampus merdeka",
      url: "/kampus-merdeka",
      icon: <RocketIcon />,
      isActive: false,
      items: [
         { title: "aktivitas", url: "/kampus-merdeka/aktivitas" },
         { title: "lowongan", url: "/kampus-merdeka/lowongan" },
      ],
   },
];
