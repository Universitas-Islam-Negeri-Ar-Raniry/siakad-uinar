import keycloak from "@/middleware/keycloak";
import { endpoint } from "@/pages/pengaturan/jadwal-seleksi/utils";

export type PesertaNilai = { id_pendaftar: string; kode: string; nama: string; ruang: string | null; hadir: boolean; nilai: number | null };

export type DataNilai = {
   jadwal: {
      id: string;
      periode: string;
      tahapan: string;
      jenis_program: string;
      tanggal: string;
      jam: string;
      kelulusan: "nilai" | "langsung" | "kelengkapan";
      wajib: boolean;
      pakai_nilai: boolean;
      terkunci: boolean;
   };
   peserta: PesertaNilai[];
   ringkasan: { peserta: number; dinilai: number; tidak_hadir: number; belum_diisi: number };
};

export type GalatImpor = { baris: number; pesan: string };

export const nilaiEndpoint = (idJadwal: string) => `${endpoint}/${idJadwal}/nilai`;

const urlApi = (path: string) => `${import.meta.env.VITE_API_ENDPOINT}${path}`;

const header = async (extra: Record<string, string> = {}) => {
   // Tanpa refresh token (mode bypass auth, Keycloak tidak di-init) updateToken melempar error.
   if (keycloak.refreshToken) await keycloak.updateToken(30);
   return { ...extra, ...(keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {}) };
};

const kirimJson = async (res: Response) => {
   const json = (await res.json().catch(() => ({}))) as { message?: string; errors?: Record<string, string>; galat?: GalatImpor[] };
   if (!res.ok) throw json;
   return json;
};

/** Simpan hadir/nilai beberapa peserta. */
export async function simpanNilai(idJadwal: string, data: { id_pendaftar: string; hadir: "IYA" | "TIDAK"; nilai: number | null }[]) {
   const res = await fetch(urlApi(nilaiEndpoint(idJadwal)), {
      method: "PUT",
      headers: await header({ "Content-Type": "application/json" }),
      body: JSON.stringify({ data }),
   });
   return kirimJson(res);
}

/** Impor nilai dari berkas .xlsx; galat per baris ada di `galat` saat gagal. */
export async function imporNilai(idJadwal: string, file: File) {
   const body = new FormData();
   body.append("file", file);
   const res = await fetch(urlApi(`${nilaiEndpoint(idJadwal)}/impor`), { method: "POST", headers: await header(), body });
   return kirimJson(res);
}

/** Unduh templat Excel berisi peserta jadwal. */
export async function unduhTemplat(idJadwal: string) {
   const res = await fetch(urlApi(`${nilaiEndpoint(idJadwal)}/templat`), { headers: await header() });
   if (!res.ok) throw new Error(`Templat gagal dibuat (${res.status}).`);
   const nama = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? "nilai.xlsx";
   const url = URL.createObjectURL(await res.blob());
   const a = document.createElement("a");
   a.href = url;
   a.download = nama;
   a.click();
   setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
