/** Konversi nilai FormData ke payload API: string kosong menjadi null. */
export const teks = (form: FormData, name: string): string | null => {
   const v = form.get(name);
   const s = typeof v === "string" ? v.trim() : "";
   return s === "" ? null : s;
};

export const wajib = (form: FormData, name: string): string => teks(form, name) ?? "";

export const angka = (form: FormData, name: string): number | null => {
   const s = teks(form, name);
   if (s === null) return null;
   const n = Number(s.replace(",", "."));
   return Number.isFinite(n) ? n : null;
};

/** Penghasilan/pekerjaan dengan id 0 atau nama kosong adalah baris placeholder di referensi. */
export const opsiValid = <T extends { id: number | string; nama: string }>(list: T[]) =>
   list.filter((o) => o.nama.trim() !== "" && (typeof o.id === "string" || o.id > 0));

export const labelWilayah = (w: { nama: string; wilayah: { nama: string; wilayah: { nama: string } | null } | null } | null | undefined) =>
   w ? [w.nama, w.wilayah?.nama, w.wilayah?.wilayah?.nama].filter(Boolean).join(", ") : "";

/** Tanggal ISO dari API ("2007-05-01T00:00:00.000Z") untuk input type="date". */
export const keTanggalInput = (v: string | null | undefined) => (v ? v.slice(0, 10) : "");
