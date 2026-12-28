import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { API_URL } from "@/lib/env";
import { HttpError } from "@/lib/api/fetcher";
import type { BerkasSyarat, DetailPendaftaran, FormOptions, KuesionerDaftarUlang, PendaftaranRingkas, PendidikanFormOptions } from "./types";

/** Galat API portal; `errors` berisi pesan per field dari validasi server. */
export class PortalError extends HttpError {
   readonly errors: Record<string, string>;
   readonly data: unknown;

   constructor(status: number, message: string, errors: Record<string, string> = {}, data?: unknown) {
      super(status, message);
      this.name = "PortalError";
      this.errors = errors;
      this.data = data;
   }
}

/** Request ke /portal/pendaftaran dengan cookie session Better Auth. */
export async function portal<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
   const res = await fetch(`${API_URL}/portal/pendaftaran${path}`, {
      method: init.method ?? "GET",
      credentials: "include",
      headers: { Accept: "application/json", ...(init.body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
   });
   const json = (await res.json().catch(() => null)) as { data?: T; message?: string; errors?: Record<string, string> } | null;
   if (!json || typeof json !== "object" || !("data" in json)) {
      throw new PortalError(res.ok ? 502 : res.status, "Respons server tidak sesuai format.");
   }
   if (!res.ok) throw new PortalError(res.status, json.message ?? `Permintaan gagal (${res.status})`, json.errors, json.data);
   return json.data as T;
}

export const qkPortal = {
   semua: ["portal"] as const,
   saya: ["portal", "saya"] as const,
   opsi: ["portal", "opsi"] as const,
   detail: (id: string) => ["portal", "detail", id] as const,
   opsiPendidikan: (id: string) => ["portal", "opsi-pendidikan", id] as const,
   berkas: (id: string) => ["portal", "berkas", id] as const,
   foto: (id: string) => ["portal", "foto", id] as const,
   kuesioner: (id: string) => ["portal", "kuesioner-daftar-ulang", id] as const,
   notifikasi: ["portal", "notifikasi"] as const,
};

export const usePendaftaranSaya = () => useQuery({ queryKey: qkPortal.saya, queryFn: () => portal<PendaftaranRingkas[]>("") });

export const useFormOptions = () =>
   useQuery({ queryKey: qkPortal.opsi, queryFn: () => portal<FormOptions>("/form-options"), staleTime: 1000 * 60 * 30 });

export const useDetailPendaftaran = (id: string) =>
   useQuery({ queryKey: qkPortal.detail(id), queryFn: () => portal<DetailPendaftaran>(`/${id}`) });

export const usePendidikanFormOptions = (id: string) =>
   useQuery({ queryKey: qkPortal.opsiPendidikan(id), queryFn: () => portal<PendidikanFormOptions>(`/${id}/pendidikan/form-options`) });

export const useBerkas = (id: string) =>
   useQuery({ queryKey: qkPortal.berkas(id), queryFn: () => portal<BerkasSyarat[]>(`/${id}/berkas`) });

const urlBerkas = (id: string, idSyarat: string) => `${API_URL}/portal/pendaftaran/${id}/berkas/${idSyarat}`;

function kirimFile(url: string, file: File, onProgress?: (progress: number) => void): Promise<void> {
   return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open("PUT", url);
      request.withCredentials = true;
      request.setRequestHeader("Accept", "application/json");
      request.upload.onprogress = (event) => {
         if (event.lengthComputable && event.total > 0) onProgress?.(Math.round((event.loaded / event.total) * 100));
      };
      request.onload = () => {
         let json: { message?: string; errors?: Record<string, string> } = {};
         try {
            json = JSON.parse(request.responseText) as typeof json;
         } catch {
            // Some proxy errors are not JSON; the HTTP status still gives a useful failure.
         }
         if (request.status < 200 || request.status >= 300) {
            reject(new PortalError(request.status, json.message ?? `Permintaan gagal (${request.status})`, json.errors));
            return;
         }
         onProgress?.(100);
         resolve();
      };
      request.onerror = () => reject(new Error("Koneksi terputus saat mengunggah. Periksa koneksi lalu coba lagi."));
      request.onabort = () => reject(new Error("Unggahan dibatalkan."));
      const body = new FormData();
      body.append("file", file);
      request.send(body);
   });
}

async function kirimBerkas(id: string, idSyarat: string, isi: File | string, onProgress?: (progress: number) => void) {
   if (typeof isi !== "string") {
      await kirimFile(urlBerkas(id, idSyarat), isi, onProgress);
      return;
   }

   const res = await fetch(urlBerkas(id, idSyarat), {
      method: "PUT",
      credentials: "include",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ link: isi }),
   });
   const json = (await res.json().catch(() => ({}))) as { message?: string; errors?: Record<string, string> };
   if (!res.ok) throw new PortalError(res.status, json.message ?? `Permintaan gagal (${res.status})`, json.errors);
}

/** Unggah berkas (File) atau simpan tautan (string) untuk satu syarat. */
export function useKirimBerkas(id: string) {
   const queryClient = useQueryClient();
   return useMutation({
      mutationFn: ({ idSyarat, isi, onProgress }: { idSyarat: string; isi: File | string; onProgress?: (progress: number) => void }) =>
         kirimBerkas(id, idSyarat, isi, onProgress),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: qkPortal.semua }),
   });
}

/** Buka berkas unggahan di tab baru; diambil dengan cookie session karena berkas tidak publik. */
export async function lihatBerkas(id: string, idSyarat: string) {
   const tab = window.open("", "_blank");
   try {
      const res = await fetch(`${urlBerkas(id, idSyarat)}/unduh`, { credentials: "include" });
      if (!res.ok) throw new PortalError(res.status, "Berkas tidak dapat dibuka.");
      const url = URL.createObjectURL(await res.blob());
      if (tab) tab.location.href = url;
      else window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
   } catch (error) {
      tab?.close();
      throw error;
   }
}

const urlFoto = (id: string) => `${API_URL}/portal/pendaftaran/${id}/foto`;

/** Ambil pratinjau pas foto melalui cookie session. */
export async function lihatFoto(id: string) {
   const res = await fetch(urlFoto(id), { credentials: "include" });
   if (!res.ok) throw new PortalError(res.status, res.status === 404 ? "Pas foto belum diunggah." : "Pas foto tidak dapat dibuka.");
   return URL.createObjectURL(await res.blob());
}

/** Unggah pas foto JPG/PNG maksimal 2 MB. */
export function useKirimFoto(id: string) {
   const queryClient = useQueryClient();
   return useMutation({
      mutationFn: ({ file, onProgress }: { file: File; onProgress?: (progress: number) => void }) => kirimFile(urlFoto(id), file, onProgress),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: qkPortal.semua }),
   });
}

/** Ambil PDF portal melalui cookie session lalu buka di tab baru (dibuka dulu agar tidak diblokir popup). */
async function bukaPdfPortal(path: string, cadangan: string) {
   const tab = window.open("", "_blank");
   try {
      const res = await fetch(`${API_URL}/portal/pendaftaran/${path}`, { credentials: "include" });
      if (!res.ok) {
         const json = (await res.json().catch(() => ({}))) as { message?: string };
         throw new PortalError(res.status, json.message ?? cadangan);
      }
      const url = URL.createObjectURL(await res.blob());
      if (tab) tab.location.href = url;
      else window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
   } catch (error) {
      tab?.close();
      throw error;
   }
}

/** Unduh kartu peserta PDF. */
export const unduhKartu = (id: string) => bukaPdfPortal(`${id}/kartu`, "Kartu peserta belum tersedia.");

/** Unduh bukti diterima PDF. */
export const unduhBuktiDiterima = (id: string) => bukaPdfPortal(`${id}/bukti-diterima`, "Bukti diterima belum tersedia.");

/** Buka bukti daftar ulang (PDF) di tab baru; tersedia setelah lunas. */
export const unduhBuktiDaftarUlang = (id: string) => bukaPdfPortal(`${id}/bukti-daftar-ulang`, "Bukti daftar ulang belum tersedia.");

/** Buka bukti ringkasan finalisasi setelah pendaftaran dikunci. */
export const unduhBuktiFinalisasi = (id: string) => bukaPdfPortal(`${id}/bukti-finalisasi`, "Bukti finalisasi belum tersedia.");

export const useKuesionerDaftarUlang = (id: string, aktif: boolean) =>
   useQuery({ queryKey: qkPortal.kuesioner(id), queryFn: () => portal<KuesionerDaftarUlang>(`/${id}/daftar-ulang/kuesioner`), enabled: aktif });

export type NotifikasiPortal = {
   id: string;
   jenis: "pembayaran_formulir_dikonfirmasi" | "berkas_perlu_perbaikan" | "jadwal_seleksi_diperbarui" | "hasil_seleksi_diumumkan" | "daftar_ulang_dibuka";
   status: "MENUNGGU" | "TERKIRIM" | "GAGAL";
   dibuat_pada: string;
};

export const useNotifikasiPortal = () =>
   useQuery({ queryKey: qkPortal.notifikasi, queryFn: () => portal<NotifikasiPortal[]>("/notifikasi") });

/** Simpan lalu muat ulang data pendaftaran (detail dan daftar). */
export function useSimpan<TBody>(path: string, method: "POST" | "PUT" | "DELETE" = "PUT") {
   const queryClient = useQueryClient();
   return useMutation({
      mutationFn: (body?: TBody) => portal<unknown>(path, { method, body }),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: qkPortal.semua }),
   });
}

/** Mutasi dengan path dinamis (mis. hapus pilihan tertentu). */
export function useAksi() {
   const queryClient = useQueryClient();
   return useMutation({
      mutationFn: ({ path, method, body }: { path: string; method: "POST" | "PUT" | "DELETE"; body?: unknown }) =>
         portal<unknown>(path, { method, body }),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: qkPortal.semua }),
   });
}

/** Pencarian referensi (wilayah, sekolah, perguruan tinggi); minimal 3 huruf. */
export const cariReferensi = <T>(jenis: "cari-wilayah" | "cari-sekolah" | "cari-perguruan-tinggi", query: string) =>
   portal<T[]>(`/${jenis}?query=${encodeURIComponent(query)}`);

export const prodiPerguruanTinggi = (id_all_pt: string) =>
   portal<
      { id_prodi: string; kode_program_studi: string | null; nama_program_studi: string | null; nama_jenjang_pendidikan: string | null }[]
   >(`/prodi-perguruan-tinggi/${id_all_pt}`);

export function pesanGalat(error: unknown): string {
   if (error instanceof PortalError && error.status === 401) return "Sesi Anda berakhir. Silakan masuk kembali.";
   if (error instanceof Error) return error.message;
   return "Terjadi kesalahan. Coba lagi.";
}

export const galatField = (error: unknown): Record<string, string> => (error instanceof PortalError ? error.errors : {});

export interface RingkasanKlaim {
   nama: string;
   tanggal_lahir: string;
   prodi: string;
   jenis_program: string;
   periode: { jalur: string; gelombang: string };
}

/** Cocokkan data peserta lulus nasional; batas 5 percobaan per 15 menit. */
export const periksaKlaim = (body: { nomor_ujian: string; tanggal_lahir: string; nama_ibu: string }) =>
   portal<RingkasanKlaim>("/klaim-nasional/periksa", { method: "POST", body });

/** Klaim data nasional sekaligus membuat pendaftaran; mengembalikan `{ id }`. */
export function useKlaimNasional() {
   const queryClient = useQueryClient();
   return useMutation({
      mutationFn: (body: Record<string, unknown>) => portal<{ id: string }>("/klaim-nasional", { method: "POST", body }),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: qkPortal.semua }),
   });
}
