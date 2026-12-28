import { queryClient } from "@/hooks/queryClient";
import keycloak from "@/middleware/keycloak";
import { endpoint } from "../../../utils";

export const pesertaNasionalEndpoint = `${endpoint}/peserta-nasional`;

export type GalatImpor = { baris: number; pesan: string };

export type StatusKlaim = "terklaim" | "belum";

export type PesertaNasional = {
   id: string;
   nomor_ujian: string;
   nama: string;
   tanggal_lahir: string;
   nama_ibu: string;
   nisn: string | null;
   kode_prodi: string;
   nama_prodi: string;
   terklaim: boolean;
   id_pendaftar: string | null;
   diklaim_pada: string | null;
};

export type HasilImpor = { message?: string; simpan: boolean; jumlah: number; galat: GalatImpor[] };

/** Galat impor: `galat` per baris bila ada, `message` selalu dari server. */
export type GalatApi = { message?: string; galat?: GalatImpor[] };

const urlApi = (path: string) => `${import.meta.env.VITE_API_ENDPOINT}${pesertaNasionalEndpoint}/${path}`;

const header = async (extra: Record<string, string> = {}) => {
   // Tanpa refresh token (mode bypass auth, Keycloak tidak di-init) updateToken melempar error.
   if (keycloak.refreshToken) await keycloak.updateToken(30);
   return { ...extra, ...(keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {}) };
};

/** Unduh templat Excel impor peserta nasional. */
export async function unduhTemplatPesertaNasional(idJenisProgram: string) {
   const res = await fetch(urlApi(`${idJenisProgram}/templat`), { headers: await header() });
   if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(json.message ?? `Templat gagal dibuat (${res.status}).`);
   }
   const nama = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? "peserta-lulus-nasional.xlsx";
   const url = URL.createObjectURL(await res.blob());
   const a = document.createElement("a");
   a.href = url;
   a.download = nama;
   a.click();
   setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Impor berkas .xlsx; `simpan=false` hanya pratinjau. Gagal melempar `GalatApi`. */
export async function imporPesertaNasional(idJenisProgram: string, file: File, simpan: boolean): Promise<HasilImpor> {
   const body = new FormData();
   body.append("file", file);
   const res = await fetch(urlApi(`${idJenisProgram}/impor?simpan=${simpan}`), { method: "POST", headers: await header(), body });
   const json = (await res.json().catch(() => ({}))) as HasilImpor & GalatApi;
   if (!res.ok) throw json;
   return json;
}

/** Hapus satu baris peserta yang belum diklaim. */
export async function hapusPesertaNasional(idJenisProgram: string, id: string) {
   const res = await fetch(urlApi(`${idJenisProgram}/${id}`), { method: "DELETE", headers: await header() });
   const json = (await res.json().catch(() => ({}))) as { message?: string };
   if (!res.ok) throw json;
   return json;
}

/** Muat ulang daftar peserta nasional jenis program ini. */
export const muatUlangPesertaNasional = (idJenisProgram: string) =>
   queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0] ?? "") === `${pesertaNasionalEndpoint}/${idJenisProgram}` });
