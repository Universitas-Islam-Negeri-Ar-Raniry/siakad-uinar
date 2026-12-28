import type { IyaTidak } from "@/lib/types/iya_tidak";

export const endpoint = "/hasil-studi/kartu-hasil-studi";

export interface KartuHasilStudiDetail {
   id: number;
   nilai_angka: string | null;
   nilai_indeks: string | null;
   nilai_bobot: string | null;
   nilai_huruf: string | null;
   transkrip: IyaTidak | null;
   kelas_kuliah: {
      matakuliah: {
         kode: string;
         nama: string;
         sks: string;
      };
   };
}

export interface KartuHasilStudi {
   id: number;
   id_periode: string;
   periode: {
      nama: string;
   };
   status_semester: {
      semester: string | null;
      ips: string | null;
      ipk: string | null;
      sks_semester: string;
      total_sks: string;
   } | null;
   krs_detail: KartuHasilStudiDetail[];
}

export const hitungTotal = (details: KartuHasilStudiDetail[]) =>
   details.reduce(
      (total, item) => ({
         sks: total.sks + Number(item.kelas_kuliah.matakuliah.sks || 0),
         bobot: total.bobot + Number(item.nilai_bobot || 0),
      }),
      { sks: 0, bobot: 0 },
   );

export const formatIp = (value: string | null | undefined): string => (value == null || value === "" ? "-" : Number(value).toFixed(2));
