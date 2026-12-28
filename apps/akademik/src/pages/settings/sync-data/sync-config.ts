import { BookOpen, type LucideIcon } from "lucide-react";

export type SyncConfig = {
   title: string;
   source: string;
   icon: LucideIcon;
   endpoint: string;
   id: string;
   matcher?: string;
   params?: Record<string, string>;
   useQueue?: boolean;
   jobType?: string;
};

export const syncGroups: SyncConfig[] = [
   {
      id: "matakuliah",
      title: "Mata Kuliah",
      source: "Sevima",
      icon: BookOpen,
      endpoint: "/settings/sync/matakuliah",
      matcher: "/perkuliahan/kurikulum/matakuliah",
   },
   {
      id: "kurikulum-program-studi",
      title: "Kurikulum Program Studi",
      source: "Sevima",
      icon: BookOpen,
      endpoint: "/settings/sync/kurikulum-program-studi",
      matcher: "/settings/sync-data",
   },
   {
      id: "matakuliah-kurikulum",
      title: "Mata Kuliah Kurikulum",
      source: "Sevima",
      icon: BookOpen,
      endpoint: "/settings/sync/matakuliah-kurikulum",
      matcher: "/settings/sync-data",
   },
   {
      id: "matakuliah-kurikulum-prasyarat",
      title: "Mata Kuliah Prasyarat Kurikulum",
      source: "Sevima",
      icon: BookOpen,
      endpoint: "/settings/sync/matakuliah-kurikulum-prasyarat",
      matcher: "/settings/sync-data",
   },
   {
      id: "cpmk-mata-kuliah",
      title: "CPMK Mata Kuliah",
      source: "Sevima",
      icon: BookOpen,
      endpoint: "/settings/sync/cpmk-matakuliah",
      matcher: "/perkuliahan/kurikulum/matakuliah",
      useQueue: true,
      jobType: "cpmk-matakuliah",
   },
   {
      id: "kelas-kuliah",
      title: "Kelas Kuliah",
      source: "Sevima",
      icon: BookOpen,
      endpoint: "/settings/sync/kelas-kuliah",
      matcher: "/perkuliahan/kelas/kelas-kuliah",
      useQueue: true,
      jobType: "kelas-kuliah",
   },
   {
      id: "roster-perkuliahan",
      title: "Roster Perkuliahan",
      source: "Sevima",
      icon: BookOpen,
      endpoint: "/settings/sync/roster-perkuliahan",
      matcher: "/perkuliahan/kelas/roster-perkuliahan",
      useQueue: true,
      jobType: "roster-perkuliahan",
   },
   {
      id: "status-semester-mahasiswa",
      title: "Status Semester Mahasiswa",
      source: "Sevima",
      icon: BookOpen,
      endpoint: "/settings/sync/status-semester-mahasiswa",
      matcher: "/perkuliahan/kelas/status-semester-mahasiswa",
      useQueue: true,
      jobType: "status-semester-mahasiswa",
   },
   {
      id: "mahasiswa-lulus-do",
      title: "Mahasiswa Lulus/DO",
      source: "Feeder PDDIKTI",
      icon: BookOpen,
      endpoint: "/settings/sync/mahasiswa-lulus-do",
      matcher: "/perkuliahan/kelas/mahasiswa-lulus-do",
      useQueue: true,
      jobType: "mahasiswa-lulus-do",
   },
   {
      id: "krs-mahasiswa",
      title: "KRS Mahasiswa",
      source: "Sevima",
      icon: BookOpen,
      endpoint: "/settings/sync/krs-mahasiswa",
      matcher: "/settings/sync-data",
      useQueue: true,
      jobType: "krs-mahasiswa",
   },
   {
      id: "nilai-mahasiswa",
      title: "Nilai Mahasiswa",
      source: "Sevima",
      icon: BookOpen,
      endpoint: "/settings/sync/nilai-mahasiswa",
      matcher: "/settings/sync-data",
      useQueue: true,
      jobType: "nilai-mahasiswa",
   },
];
