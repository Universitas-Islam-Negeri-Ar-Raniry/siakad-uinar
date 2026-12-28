import { queryClient } from "@/hooks/queryClient";
import keycloak from "@/middleware/keycloak";
import { endpoint } from "../../../utils";

export const daftarUlangEndpoint = `${endpoint}/daftar-ulang`;

export type StatusDaftarUlang = "BELUM" | "MENUNGGU_PEMBAYARAN" | "LUNAS";

export type PendaftarDaftarUlang = {
   id_pendaftar: string;
   kode: string;
   nama: string;
   prodi: string;
   aktif: boolean;
   status: StatusDaftarUlang;
   dikonfirmasi_pada: string | null;
   lunas_pada: string | null;
   nim: string | null;
   nim_dibatalkan: boolean;
};

export type DataDaftarUlang = {
   jenis_program: string;
   tanggal_awal: string | null;
   tanggal_akhir: string | null;
   diumumkan: boolean;
   ringkasan: { diterima: number; belum: number; menunggu: number; lunas: number };
   pendaftar: PendaftarDaftarUlang[];
};

export type HasilLunas = { message?: string; data?: { lunas: { kode: string; nim: string }[]; gagal: { kode: string; pesan: string }[] } };
export type JawabanAdmin = { id: string; kode: string; pertanyaan: string; jenis: string; jawaban: string[] };

export const LABEL_STATUS: Record<StatusDaftarUlang, string> = {
   BELUM: "Belum daftar ulang",
   MENUNGGU_PEMBAYARAN: "Menunggu pembayaran",
   LUNAS: "Lunas",
};

export const LABEL_NIM_DIBATALKAN = "NIM dibatalkan";

const header = async (extra: Record<string, string> = {}) => {
   // Tanpa refresh token (mode bypass auth, Keycloak tidak di-init) updateToken melempar error.
   if (keycloak.refreshToken) await keycloak.updateToken(30);
   return { ...extra, ...(keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {}) };
};

const kirim = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
   const res = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${daftarUlangEndpoint}${path}`, {
      ...init,
      headers: await header(init.body ? { "Content-Type": "application/json" } : {}),
   });
   const json = (await res.json().catch(() => ({}))) as T & { message?: string };
   if (!res.ok) throw json;
   return json;
};

/** Tandai lunas (massal); NIM terbit untuk tiap pendaftar yang berhasil. */
export const tandaiLunas = (idJenisProgram: string, id_pendaftar: string[], catatan_pembayaran: string) =>
   kirim<HasilLunas>(`/${idJenisProgram}/lunas`, { method: "PUT", body: JSON.stringify({ id_pendaftar, catatan_pembayaran }) });

/** Batalkan konfirmasi yang belum lunas. */
export const batalkanDaftarUlang = (idJenisProgram: string, idPendaftar: string) =>
   kirim<{ message?: string }>(`/${idJenisProgram}/${idPendaftar}`, { method: "DELETE" });

/** Jawaban kuesioner seorang pendaftar. */
export const ambilJawaban = (idJenisProgram: string, idPendaftar: string) => kirim<{ data: JawabanAdmin[] }>(`/${idJenisProgram}/jawaban/${idPendaftar}`);

/** Unduh ekspor daftar ulang (.xlsx). */
export async function eksporDaftarUlang(idJenisProgram: string) {
   const res = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${daftarUlangEndpoint}/${idJenisProgram}/ekspor`, { headers: await header() });
   if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(json.message ?? `Ekspor gagal (${res.status}).`);
   }
   const url = URL.createObjectURL(await res.blob());
   const a = document.createElement("a");
   a.href = url;
   a.download = "daftar-ulang.xlsx";
   a.click();
   setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Muat ulang data daftar ulang jenis program ini. */
export const muatUlangDaftarUlang = (idJenisProgram: string) =>
   queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0] ?? "") === `${daftarUlangEndpoint}/${idJenisProgram}` });
