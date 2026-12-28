import { headerKonten } from "@/hooks/header-konten";
import { queryClient } from "@/hooks/queryClient";
import keycloak from "@/middleware/keycloak";
import { endpoint } from "../../../utils";

export type GalatBerkas = { message?: string; errors?: { file?: string; link?: string } };

const urlBerkas = (idPendaftar: string, idSyarat: string) => `${import.meta.env.VITE_API_ENDPOINT}${endpoint}/${idPendaftar}/berkas/${idSyarat}`;

const otorisasi = async (): Promise<Record<string, string>> => {
   // Tanpa refresh token (mode bypass auth, Keycloak tidak di-init) updateToken melempar error.
   if (keycloak.refreshToken) await keycloak.updateToken(30);
   return keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {};
};

const kirim = async (url: string, init: RequestInit): Promise<{ message?: string }> => {
   const res = await fetch(url, { ...init, headers: { ...headerKonten(init.body), ...(await otorisasi()) } });
   const json = (await res.json().catch(() => ({}))) as GalatBerkas;
   if (!res.ok) throw json;
   return json;
};

/** Unggah berkas (multipart field `file`) atau simpan tautan (JSON `{ link }`) untuk satu syarat. */
export const simpanBerkasDaftarUlang = (idPendaftar: string, idSyarat: string, isi: File | string) => {
   let body: BodyInit;
   if (typeof isi === "string") body = JSON.stringify({ link: isi });
   else {
      const data = new FormData();
      data.append("file", isi);
      body = data;
   }
   return kirim(urlBerkas(idPendaftar, idSyarat), { method: "PUT", body });
};

export const hapusBerkasDaftarUlang = (idPendaftar: string, idSyarat: string) => kirim(urlBerkas(idPendaftar, idSyarat), { method: "DELETE" });

/** Ambil berkas lewat server lalu buka di tab baru; tautan Drive tidak dikirim ke klien. */
export async function bukaBerkasDaftarUlang(idPendaftar: string, idSyarat: string) {
   const tab = window.open("", "_blank");
   try {
      const res = await fetch(`${urlBerkas(idPendaftar, idSyarat)}/unduh`, { headers: await otorisasi() });
      if (!res.ok) throw new Error(res.status === 404 ? "Berkas tidak ditemukan." : `Berkas gagal dibuka (${res.status}).`);
      const url = URL.createObjectURL(await res.blob());
      if (tab) tab.location.href = url;
      else window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
   } catch (error) {
      tab?.close();
      throw error;
   }
}

/** Muat ulang daftar berkas dan detail daftar ulang pendaftar. */
export const muatUlangBerkas = (idPendaftar: string) =>
   queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0] ?? "").startsWith(`${endpoint}/${idPendaftar}`) });
