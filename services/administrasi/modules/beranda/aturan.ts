import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { kunciAktif } from "../../../lib/api-kunci";

dayjs.extend(utc);
dayjs.extend(timezone);

const ZONA = "Asia/Jakarta";
const JUMLAH_HARI = 7;
const HARI_PERINGATAN = 30;
const SATU_HARI_MS = 86_400_000;

export type PermintaanHarian = { tanggal: string; berhasil: number; ditolak: number; galat: number };

/** Key yang sudah dicabut tidak perlu disertakan. Client di `prisma/prisma.ts` mengubah Date jadi teks ISO. */
export type KlienDenganKunci = {
   id: string;
   nama: string;
   aktif: "IYA" | "TIDAK";
   api_kunci: { awalan: string; dicabut_pada: Date | string | null; kedaluwarsa_pada: Date | string | null }[];
};

export type Peringatan = {
   jenis: "TANPA_KEY" | "KEY_LEWAT" | "KEY_SEGERA";
   id_aplikasi: string;
   nama: string;
   awalan: string | null;
   kedaluwarsa_pada: Date | string | null;
};

const URUTAN: Record<Peringatan["jenis"], number> = { TANPA_KEY: 0, KEY_LEWAT: 1, KEY_SEGERA: 2 };

const keMs = (tanggal: Date | string | null) => (tanggal === null ? 0 : new Date(tanggal).getTime());

const hariPertama = (sekarang: Date) =>
   dayjs(sekarang)
      .tz(ZONA)
      .startOf("day")
      .subtract(JUMLAH_HARI - 1, "day");

export const awalTujuhHari = (sekarang: Date) => hariPertama(sekarang).toDate();

export const isiHariKosong = (baris: PermintaanHarian[], sekarang: Date): PermintaanHarian[] => {
   const awal = hariPertama(sekarang);

   return Array.from({ length: JUMLAH_HARI }, (_, i) => {
      const tanggal = awal.add(i, "day").format("YYYY-MM-DD");

      return baris.find((item) => item.tanggal === tanggal) ?? { tanggal, berhasil: 0, ditolak: 0, galat: 0 };
   });
};

const peringatanKlien = (klien: KlienDenganKunci, sekarang: Date): Peringatan[] => {
   const dasar = { id_aplikasi: klien.id, nama: klien.nama };

   // Satu peringatan cukup: tanpa key yang berlaku, rincian key lama tidak menambah informasi.
   if (!klien.api_kunci.some((kunci) => kunciAktif(kunci, sekarang))) {
      return [{ ...dasar, jenis: "TANPA_KEY", awalan: null, kedaluwarsa_pada: null }];
   }

   const batas = sekarang.getTime() + HARI_PERINGATAN * SATU_HARI_MS;

   return klien.api_kunci
      .filter(({ kedaluwarsa_pada }) => kedaluwarsa_pada !== null && keMs(kedaluwarsa_pada) <= batas)
      .map((kunci) => ({
         ...dasar,
         jenis: kunciAktif(kunci, sekarang) ? "KEY_SEGERA" : "KEY_LEWAT",
         awalan: kunci.awalan,
         kedaluwarsa_pada: kunci.kedaluwarsa_pada,
      }));
};

export const susunPeringatan = (daftar: KlienDenganKunci[], sekarang: Date): Peringatan[] =>
   daftar
      .filter((klien) => klien.aktif === "IYA")
      .flatMap((klien) => peringatanKlien(klien, sekarang))
      .sort(
         (a, b) =>
            URUTAN[a.jenis] - URUTAN[b.jenis] || keMs(a.kedaluwarsa_pada) - keMs(b.kedaluwarsa_pada),
      );
