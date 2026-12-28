import { queryClient } from "@/hooks/queryClient";
import keycloak from "@/middleware/keycloak";
import { endpoint } from "../../../utils";
import type { Keputusan } from "./keputusan";

export const kelulusanEndpoint = `${endpoint}/kelulusan`;

export { keputusanAwal, type DataKelulusan, type Keputusan, type ProdiKelulusan, type UsulanKelulusan } from "./keputusan";
const header = async (extra: Record<string, string> = {}) => {
   // Tanpa refresh token (mode bypass auth, Keycloak tidak di-init) updateToken melempar error.
   if (keycloak.refreshToken) await keycloak.updateToken(30);
   return { ...extra, ...(keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {}) };
};

/** Simpan penetapan kelulusan satu jenis program. */
export async function tetapkanKelulusan(idJenisProgram: string, keputusan: ({ id_pendaftar: string } & Keputusan)[]) {
   const res = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${kelulusanEndpoint}/${idJenisProgram}`, {
      method: "PUT",
      headers: await header({ "Content-Type": "application/json" }),
      body: JSON.stringify({ keputusan }),
   });
   const json = (await res.json().catch(() => ({}))) as { message?: string; errors?: Record<string, string> };
   if (!res.ok) throw json;
   return json;
}

/** Unduh ekspor hasil kelulusan (.xlsx). */
export async function eksporKelulusan(idJenisProgram: string) {
   const res = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${kelulusanEndpoint}/${idJenisProgram}/ekspor`, { headers: await header() });
   if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(json.message ?? `Ekspor gagal (${res.status}).`);
   }
   const url = URL.createObjectURL(await res.blob());
   const a = document.createElement("a");
   a.href = url;
   a.download = "kelulusan.xlsx";
   a.click();
   setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Muat ulang data kelulusan jenis program ini. */
export const muatUlangKelulusan = (idJenisProgram: string) =>
   queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0] ?? "") === `${kelulusanEndpoint}/${idJenisProgram}` });
