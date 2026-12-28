import { queryClient } from "@/hooks/queryClient";
import keycloak from "@/middleware/keycloak";
import { endpoint } from "../../../utils";

export type RuangJadwal = {
   id: string;
   id_ruang_kuliah: string;
   kode: string;
   nama: string | null;
   kapasitas: number;
   urutan: number;
   terisi: number;
};

export type DataRuang = {
   jadwal: {
      id: string;
      periode: string;
      tahapan: string;
      menggunakan_ruangan: "IYA" | "TIDAK";
      jenis_program: string;
      tanggal: string;
      jam: string;
   };
   ruang: RuangJadwal[];
   belum_dapat_ruang: number;
};

export type PesertaRuang = { id_pendaftar: string; kode_pendaftar: string; nama_mahasiswa: string; layak: boolean };

export type GagalApi = { message?: string; errors?: Record<string, string> };

export const pesanGagal = (error: unknown, cadangan: string) => {
   const gagal = error as GagalApi;
   return Object.values(gagal?.errors ?? {})[0] ?? gagal?.message ?? cadangan;
};

export const ruangEndpoint = (idJadwal: string) => `${endpoint}/${idJadwal}/ruang`;

export const labelRuang = (ruang: Pick<RuangJadwal, "kode" | "nama">) => (ruang.nama ? `${ruang.kode} — ${ruang.nama}` : ruang.kode);

/** Muat ulang semua data halaman jadwal ini (ruang, peserta per ruang) dan daftar jadwal (kolom ruang). */
export const muatUlangJadwal = (idJadwal: string) =>
   queryClient.invalidateQueries({
      predicate: (query) => {
         const kunci = String(query.queryKey[0] ?? "");
         return kunci.startsWith(`${endpoint}/${idJadwal}/`) || kunci === endpoint;
      },
   });

/** Permintaan dengan token Keycloak untuk aksi tanpa hook bawaan (DELETE ber-path, PUT tanpa body form). */
export async function kirim<T = unknown>(path: string, method: "PUT" | "DELETE" | "POST", body?: unknown) {
   // Tanpa refresh token (mode bypass auth, Keycloak tidak di-init) updateToken melempar error.
   if (keycloak.refreshToken) await keycloak.updateToken(30);
   const res = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${path}`, {
      method,
      headers: {
         ...(body === undefined ? {} : { "Content-Type": "application/json" }),
         ...(keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
   });
   const json = (await res.json().catch(() => ({}))) as { data?: T; message?: string };
   if (!res.ok) throw json;
   return json as { data?: T; message?: string };
}

/** Ambil PDF daftar hadir dengan token lalu buka di tab baru; PDF tidak punya tautan publik. */
export async function bukaDaftarHadir(idJadwal: string, idRuang: string) {
   const tab = window.open("", "_blank");
   try {
      if (keycloak.refreshToken) await keycloak.updateToken(30);
      const res = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${ruangEndpoint(idJadwal)}/${idRuang}/daftar-hadir`, {
         headers: keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {},
      });
      if (!res.ok) throw new Error(`Daftar hadir gagal dibuat (${res.status}).`);
      const url = URL.createObjectURL(await res.blob());
      if (tab) tab.location.href = url;
      else window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
   } catch (error) {
      tab?.close();
      throw error;
   }
}
