import { CalendarDaysIcon, ClipboardListIcon, HouseIcon, PresentationIcon, UsersIcon } from "lucide-react";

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
      title: "bimbingan",
      url: "/bimbingan",
      icon: <UsersIcon />,
      isActive: false,
      items: [
         { title: "konsultasi", url: "/bimbingan/konsultasi" },
         { title: "pembimbing akademik", url: "/bimbingan/pembimbing-akademik" },
         { title: "proposal tugas akhir", url: "/bimbingan/proposal-tugas-akhir" },
         { title: "daftar tugas akhir", url: "/bimbingan/daftar-tugas-akhir" },
         { title: "kegiatan pendukung", url: "/bimbingan/kegiatan-pendukung" },
      ],
   },
   {
      title: "jadwal",
      url: "/jadwal",
      icon: <CalendarDaysIcon />,
      isActive: false,
      items: [
         { title: "kalender akademik", url: "/jadwal/kalender-akademik" },
         { title: "jadwal mingguan", url: "/jadwal/jadwal-mingguan" },
         { title: "jadwal semester ini", url: "/jadwal/jadwal-semester-ini" },
         { title: "jadwal kepaniteraan", url: "/jadwal/jadwal-kepaniteraan" },
      ],
   },
   {
      title: "perkuliahan",
      url: "/perkuliahan",
      icon: <PresentationIcon />,
      isActive: false,
      items: [
         {
            title: "e-learning",
            url: "/perkuliahan/e-learning",
            items: [
               { title: "kelas virtual", url: "/perkuliahan/e-learning/kelas-virtual" },
               { title: "kelas MBKM", url: "/perkuliahan/e-learning/kelas-mbkm" },
            ],
         },
         { title: "mata kuliah", url: "/perkuliahan/mata-kuliah" },
         { title: "kelas kuliah", url: "/perkuliahan/kelas-kuliah" },
         { title: "berhenti studi", url: "/perkuliahan/berhenti-studi" },
      ],
   },
   {
      title: "laporan",
      url: "/laporan",
      icon: <ClipboardListIcon />,
      isActive: false,
      items: [
         {
            title: "perkuliahan",
            url: "/laporan/perkuliahan",
            items: [
               { title: "persentase kehadiran mahasiswa", url: "/laporan/perkuliahan/persentase-kehadiran-mahasiswa" },
               { title: "absensi mahasiswa", url: "/laporan/perkuliahan/absensi-mahasiswa" },
               { title: "mahasiswa tercekal ujian", url: "/laporan/perkuliahan/mahasiswa-tercekal-ujian" },
            ],
         },
      ],
   },
];
