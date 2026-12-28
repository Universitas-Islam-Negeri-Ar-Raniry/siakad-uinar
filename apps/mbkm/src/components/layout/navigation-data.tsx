import { ChartNoAxesCombinedIcon, ClipboardListIcon, FileTextIcon, GraduationCapIcon, HouseIcon, SettingsIcon } from "lucide-react";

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
      title: "aktivitas MBKM",
      url: "/aktivitas-mbkm",
      icon: <ClipboardListIcon />,
      isActive: false,
   },
   {
      title: "penawaran MBKM",
      url: "/penawaran-mbkm",
      icon: <GraduationCapIcon />,
      isActive: false,
      items: [
         {
            title: "lowongan",
            url: "/penawaran-mbkm/lowongan",
         },
         {
            title: "pendaftar",
            url: "/penawaran-mbkm/pendaftar",
         },
      ],
   },
   {
      title: "data pelengkap",
      url: "/data-pelengkap",
      icon: <FileTextIcon />,
      isActive: false,
      items: [
         {
            title: "jenis aktivitas",
            url: "/data-pelengkap/jenis-aktivitas",
         },
         {
            title: "syarat unggah aktivitas",
            url: "/data-pelengkap/syarat-unggah-aktivitas",
         },
         {
            title: "perguruan tinggi luar",
            url: "/data-pelengkap/perguruan-tinggi-luar",
         },
         {
            title: "mitra",
            url: "/data-pelengkap/mitra",
            items: [
               {
                  title: "daftar mitra",
                  url: "/data-pelengkap/mitra/daftar-mitra",
               },
               {
                  title: "jenis mitra",
                  url: "/data-pelengkap/mitra/jenis-mitra",
               },
               {
                  title: "jenis industri",
                  url: "/data-pelengkap/mitra/jenis-industri",
               },
               {
                  title: "ukuran mitra",
                  url: "/data-pelengkap/mitra/ukuran-mitra",
               },
               {
                  title: "posisi pekerjaan",
                  url: "/data-pelengkap/mitra/posisi-pekerjaan",
               },
               {
                  title: "posisi pekerjaan mitra",
                  url: "/data-pelengkap/mitra/posisi-pekerjaan-mitra",
               },
            ],
         },
         {
            title: "rekom mata kuliah",
            url: "/data-pelengkap/rekomendasi-mata-kuliah",
            items: [
               {
                  title: "rekom mata kuliah mitra",
                  url: "/data-pelengkap/rekomendasi-mata-kuliah/rekomendasi-mata-kuliah-mitra",
               },
               {
                  title: "rekom mata kuliah PT",
                  url: "/data-pelengkap/rekomendasi-mata-kuliah/rekomendasi-mata-kuliah-pt",
               },
            ],
         },
      ],
   },
   {
      title: "pengaturan",
      url: "/pengaturan",
      icon: <SettingsIcon />,
      isActive: false,
   },
   {
      title: "laporan",
      url: "/laporan",
      icon: <ChartNoAxesCombinedIcon />,
      isActive: false,
   },
];
