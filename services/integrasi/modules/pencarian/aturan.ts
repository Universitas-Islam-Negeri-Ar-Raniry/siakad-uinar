/** Data SILAH tidak cukup untuk menjawab sesuai kontrak. Alasannya masuk log, jadi tidak boleh memuat NIM atau nilai data pribadi. */
export class DataTidakLengkap extends Error {
   override name = "DataTidakLengkap";
}

export type StatusAkm = "aktif" | "cuti" | "nonaktif";

export type StatusMahasiswa = StatusAkm | "lulus";

const JENIS_KELUAR_LULUS = "1";

const STATUS_AKM: Record<string, StatusAkm> = {
   A: "aktif",
   M: "aktif", // Kampus Merdeka
   G: "aktif", // Double Degree
   C: "cuti",
   N: "nonaktif",
};

export function statusAkm(kode: string): StatusAkm {
   const status = STATUS_AKM[kode];

   // Kode lain tidak ditebak: salah menebak membuat mahasiswa aktif ditolak, atau sebaliknya.
   if (!status) throw new DataTidakLengkap(`kode status mahasiswa tidak dikenal: ${kode}`);

   return status;
}

/** lulus_do mengalahkan AKM terakhir. Tanpa AKM dan tanpa status berarti nonaktif, sama dengan portal akademik. */
export function statusMahasiswa(
   jenisKeluar: string | undefined,
   kodeAkmTerakhir: string | undefined,
   kodeRiwayat: string | null,
): StatusMahasiswa {
   if (jenisKeluar) return jenisKeluar === JENIS_KELUAR_LULUS ? "lulus" : "nonaktif";

   return statusAkm(kodeAkmTerakhir ?? kodeRiwayat ?? "N");
}

export const semesterPendek = (idPeriode: number) => idPeriode % 10 === 3;

/** Semester Ganjil atau Genap sebelum periode ini: 20261 -> 20252, 20252 -> 20251, 20253 (pendek) -> 20252. */
export function periodeSebelumnya(idPeriode: number): number {
   return idPeriode % 10 === 1 ? idPeriode - 9 : idPeriode - 1;
}

type BagianAlamat = Record<"jalan" | "dusun" | "rt" | "rw" | "kelurahan", string | null>;

export function susunAlamat({ jalan, dusun, rt, rw, kelurahan }: BagianAlamat): string | null {
   const rtRw = [rt?.trim() && `RT ${rt.trim()}`, rw?.trim() && `RW ${rw.trim()}`].filter(Boolean).join(" ");

   return [jalan?.trim(), dusun?.trim(), rtRw, kelurahan?.trim()].filter(Boolean).join(", ") || null;
}
