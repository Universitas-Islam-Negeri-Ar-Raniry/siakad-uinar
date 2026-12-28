import type { AngkaProdi, InfoGrafikData, Item, JenisAsal, ProdiInfo } from "../../types";
import type { FilterAsal } from "./filter-asal";
import { formatAngka } from "../../utils";

export type BarisAngka = AngkaProdi & { mahasiswa_lalu: number };
export type KelompokFakultas = { id: string; nama: string; angka: BarisAngka; prodi: ProdiInfo[] };

const NOL: BarisAngka = { peminat: 0, pendaftar: 0, lulus: 0, daftar_ulang: 0, mahasiswa: 0, mahasiswa_lalu: 0 };

const tambah = (a: BarisAngka, b: AngkaProdi & { mahasiswa_lalu?: number }): BarisAngka => ({
   peminat: a.peminat + b.peminat,
   pendaftar: a.pendaftar + b.pendaftar,
   lulus: a.lulus + b.lulus,
   daftar_ulang: a.daftar_ulang + b.daftar_ulang,
   mahasiswa: a.mahasiswa + b.mahasiswa,
   mahasiswa_lalu: a.mahasiswa_lalu + (b.mahasiswa_lalu ?? 0),
});

/** Kelompokkan prodi per fakultas (urut kemunculan) dan hitung subtotal; universitas ikut menjumlah "tanpa pilihan". */
export const susunTabel = (data: InfoGrafikData): { universitas: BarisAngka; fakultas: KelompokFakultas[] } => {
   const peta = new Map<string, KelompokFakultas>();
   for (const p of data.prodi) {
      const kelompok = peta.get(p.id_fakultas) ?? { id: p.id_fakultas, nama: p.fakultas, angka: NOL, prodi: [] };
      kelompok.angka = tambah(kelompok.angka, p);
      kelompok.prodi.push(p);
      peta.set(p.id_fakultas, kelompok);
   }
   const fakultas = [...peta.values()];
   const universitas = fakultas.reduce((acc, f) => tambah(acc, f.angka), tambah(NOL, data.tanpa_pilihan));
   return { universitas, fakultas };
};

/** Persen ≥ 100 naik, < 100 turun, null (tanpa pembanding) kosong. */
export const nadaPerbandingan = (persen: number | null): "naik" | "turun" | "kosong" => {
   if (persen === null) return "kosong";
   return persen >= 100 ? "naik" : "turun";
};

/** Hanya prodi yang punya pendaftar, urut pendaftar turun lalu nama. */
export const dataGrafik = (prodi: ProdiInfo[]): ProdiInfo[] =>
   prodi.filter((p) => p.pendaftar > 0).sort((a, b) => b.pendaftar - a.pendaftar || a.nama.localeCompare(b.nama));

/** Daftar asal bernomor, mis. "1. KOTA BANDA ACEH (3)". */
export const teksAsal = (items: Item[]): string[] => items.map((item, i) => `${i + 1}. ${item.label} (${formatAngka(item.jumlah)})`);

export const FILTER_ASAL_AWAL: FilterAsal = { jenis: "kab_kota", jumlah: "3", id_provinsi: "", id_kab_kota: "" };

export const LABEL_JENIS: Record<JenisAsal, string> = { provinsi: "Provinsi", kab_kota: "Kota/Kabupaten", sekolah: "Sekolah asal" };
