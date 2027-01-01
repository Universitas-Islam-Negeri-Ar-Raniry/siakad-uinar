import type { NavItem } from "@/components/layout/navigation-data";
import { useAuth } from "@/middleware/use-auth";
import { normalizePathname } from "./utils";

/** Halaman yang terbuka untuk operator. Hak sebenarnya dijaga server; daftar ini hanya menyesuaikan tampilan. */
const HALAMAN_OPERATOR = [
   "/portal/mahasiswa",
   "/perkuliahan/administrasi/persetujuan-krs",
   "/perkuliahan/proposal-tugas-akhir/daftar",
   "/perkuliahan/data-tugas-akhir/daftar",
] as const;

const KHUSUS_ADMIN = ["/portal/mahasiswa/forms", "/perkuliahan/data-tugas-akhir/daftar/forms"] as const;

export const HALAMAN_AWAL_OPERATOR = HALAMAN_OPERATOR[0];

const diDalam = (pathname: string, url: string) => pathname === url || pathname.startsWith(`${url}/`);

export const bolehDibukaOperator = (pathname: string) => {
   const tujuan = normalizePathname(pathname);

   return HALAMAN_OPERATOR.some((url) => diDalam(tujuan, url)) && !KHUSUS_ADMIN.some((url) => diDalam(tujuan, url));
};

export const saringMenuOperator = (items: NavItem[]): NavItem[] =>
   items.flatMap((item) => {
      if (!item.items) {
         return bolehDibukaOperator(item.url) ? [item] : [];
      }

      const anak = saringMenuOperator(item.items);

      return anak.length > 0 ? [{ ...item, items: anak, isActive: true }] : [];
   });

export const useIsOperator = () => useAuth().profile?.role_akses === "operator";
