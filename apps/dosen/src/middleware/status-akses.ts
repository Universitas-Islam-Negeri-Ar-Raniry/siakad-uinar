const PERAN = "dosen";

type StatusAkses = "memuat" | "diizinkan" | "ditolak" | "gagal";

type Masukan = {
   isLoading: boolean;
   error?: unknown;
   role?: string;
};

export function statusAkses({ isLoading, error, role }: Masukan): StatusAkses {
   if (isLoading) return "memuat";

   if (error) {
      return (error as { status?: number }).status === 403 ? "ditolak" : "gagal";
   }

   return role === PERAN ? "diizinkan" : "ditolak";
}
