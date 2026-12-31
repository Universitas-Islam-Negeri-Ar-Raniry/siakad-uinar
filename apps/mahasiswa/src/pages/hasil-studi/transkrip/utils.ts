export const endpoint = "/hasil-studi/transkrip";

export interface MatakuliahTranskrip {
   kode: string;
   nama: string;
   semester: string;
   sks: string;
   nilai_huruf: string | null;
   nilai_indeks: string | null;
   nilai_bobot: string | null;
   keterangan: "KRS" | "Pindahan";
}

export interface Transkrip {
   matakuliah?: MatakuliahTranskrip[];
   ringkasan?: {
      total_sks: number;
      sks_lulus: number;
      total_bobot: number;
      ipk: number;
   };
}
