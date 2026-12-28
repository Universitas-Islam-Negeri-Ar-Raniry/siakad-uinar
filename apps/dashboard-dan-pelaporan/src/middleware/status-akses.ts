const MODUL = "dashboard-dan-pelaporan";

type StatusAkses = "memuat" | "diizinkan" | "ditolak" | "gagal";

type Masukan = {
   isLoading: boolean;
   error?: unknown;
   moduleSlugs?: string[];
};

export function statusAkses({ isLoading, error, moduleSlugs }: Masukan): StatusAkses {
   if (isLoading) return "memuat";

   if (error) {
      return (error as { status?: number }).status === 403 ? "ditolak" : "gagal";
   }

   return moduleSlugs?.includes(MODUL) ? "diizinkan" : "ditolak";
}
