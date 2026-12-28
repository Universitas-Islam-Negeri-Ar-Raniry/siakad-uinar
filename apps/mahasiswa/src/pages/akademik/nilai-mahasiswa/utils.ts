export const endpoint = "/akademik/nilai-mahasiswa";

export interface KomponenNilai {
   komponen: string;
   bobot: string | number | null;
   nilai: number | null;
}

export interface NilaiMahasiswaDetail {
   id: number;
   nilai_angka: string | null;
   nilai_huruf: string | null;
   kelas_kuliah: {
      nama: string;
      matakuliah: {
         kode: string;
         nama: string;
         sks: string;
      };
   };
   komponen_nilai: KomponenNilai[];
}

export interface NilaiMahasiswa {
   id: number;
   id_periode: string;
   periode: {
      nama: string;
   };
   krs_detail: NilaiMahasiswaDetail[];
}

export const hitungTotalSks = (details: NilaiMahasiswaDetail[]): number =>
   details.reduce((total, item) => total + Number(item.kelas_kuliah.matakuliah.sks || 0), 0);

export const formatBobot = (bobot: KomponenNilai["bobot"]): string => (bobot == null || bobot === "" ? "-" : `${Number(bobot)}%`);
