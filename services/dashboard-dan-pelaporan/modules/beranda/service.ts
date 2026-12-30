import type { FastifyBaseLogger } from "fastify";
import type { PrismaClient } from "../../../../generated/prisma/client";
import { buatKlienFeeder } from "../../../lib/feeder";
import { buatPenghitungAkmFeeder } from "./akm-feeder";
import {
   hariIniWib,
   rasio,
   ringkasAkreditasi,
   ringkasKehadiran,
   ringkasLulusan,
   ringkasLulusanTahunan,
   ringkasPembelajaran,
   statusPeriode,
   urutkanPeminatProdi,
} from "./hitung";
import { ringkasLulusanProdi } from "./hitung-lulusan";
import { periodeSebelumnya, ringkasMahasiswa, ringkasMutasi, ringkasPrestasi } from "./hitung-mahasiswa";
import { ringkasPelaporan } from "./hitung-pelaporan";
import { ringkasAsal, ringkasJenjang, ringkasKuota, ringkasPembayaran, ringkasPeriodePendaftaran, ringkasProdi } from "./hitung-penerimaan";
import { pekanBerjalan, ringkasPekan, ringkasPerkuliahan } from "./hitung-perkuliahan";
import {
   getAkreditasi,
   getFilterOptions,
   getKehadiran,
   getLulusan,
   getMahasiswa,
   getPembelajaran,
   getPeminatProdi,
   getPenerimaan,
   getPengajaran,
   getPeriode,
   getPeriodePenerimaanTerakhir,
   type Lingkup,
} from "./repository";
import { getDataMahasiswa, getMutasi, getPrestasi, getProdiMahasiswa } from "./repository-mahasiswa";
import { getDataPelaporan } from "./repository-pelaporan";
import { getDataPenerimaan, getPeriodePendaftaranAktif, getTindakLanjut } from "./repository-penerimaan";
import { getDataPerkuliahan } from "./repository-perkuliahan";

const ID_STATUS_AKTIF = "A";

const hitungAkmFeeder = buatPenghitungAkmFeeder(buatKlienFeeder());

/** Kode periode berbentuk tahun + semester (20261), sehingga semester yang sama tahun lalu berselisih 10. */
const SELISIH_SETAHUN = 10;

export async function getFilterOptionsService(prisma: PrismaClient) {
   const { periode, fakultas } = await getFilterOptions(prisma);
   const aktif = periode.find((item) => item.status === "AKTIF") ?? periode[0];

   return {
      periode: periode.map(({ id_periode, nama }) => ({ id_periode: Number(id_periode), nama })),
      default_id_periode: aktif ? Number(aktif.id_periode) : null,
      fakultas: fakultas.map(({ id, nama, program_studi }) => ({
         id,
         nama,
         program_studi: program_studi.map((prodi) => ({ id: prodi.id, nama: `${prodi.tingkat_pend.jenjang} ${prodi.nama}` })),
      })),
   };
}

/** `null` bila periode tidak ada. */
export async function getDashboardService(prisma: PrismaClient, lingkup: Lingkup) {
   const periode = await getPeriode(prisma, lingkup.id_periode);
   if (!periode) return null;

   const hariIni = hariIniWib();
   const lingkupLalu = { ...lingkup, id_periode: lingkup.id_periode - SELISIH_SETAHUN };
   const [
      mahasiswa,
      prodi,
      akreditasi,
      penerimaan,
      pengajaran,
      lulusan,
      pembelajaran,
      kehadiran,
      peminatProdi,
      periodeLalu,
      penerimaanLalu,
   ] = await Promise.all([
      getMahasiswa(prisma, lingkup),
      getProdiMahasiswa(prisma, lingkup),
      getAkreditasi(prisma, lingkup),
      getPenerimaan(prisma, lingkup),
      getPengajaran(prisma, lingkup),
      getLulusan(prisma, lingkup),
      getPembelajaran(prisma, lingkup),
      getKehadiran(prisma, lingkup, hariIni),
      getPeminatProdi(prisma, lingkup),
      getPeriode(prisma, lingkupLalu.id_periode),
      getPenerimaan(prisma, lingkupLalu),
   ]);
   const penerimaanTerakhir = penerimaan.peminat + penerimaan.pendaftar === 0 ? await getPeriodePenerimaanTerakhir(prisma, lingkup) : null;

   const namaStatus = new Map(mahasiswa.namaStatus.map(({ id, nama }) => [id, nama]));
   const namaKeluar = new Map(mahasiswa.namaKeluar.map(({ id, nama }) => [id, nama]));
   const status = mahasiswa.status.map(({ id_status_mahasiswa: id, _count }) => ({
      id,
      nama: namaStatus.get(id) ?? id,
      jumlah: _count._all,
   }));
   const aktif = status.find((item) => item.id === ID_STATUS_AKTIF)?.jumlah ?? 0;
   const { perguruanTinggi } = akreditasi;

   return {
      periode: { id_periode: Number(periode.id_periode), nama: periode.nama, status: statusPeriode(periode, hariIni) },
      mahasiswa: {
         total: status.reduce((total, item) => total + item.jumlah, 0),
         aktif,
         status,
         rerata_ips: mahasiswa.ips._avg.ips === null ? null : Number(mahasiswa.ips._avg.ips),
         tanpa_status: mahasiswa.tanpaStatus,
         keluar: mahasiswa.keluar
            .map(({ id_jenis_keluar: id, _count }) => ({ id, nama: namaKeluar.get(id) ?? id, jumlah: _count._all }))
            .sort((a, b) => b.jumlah - a.jumlah),
      },
      akreditasi: {
         perguruan_tinggi: perguruanTinggi && {
            peringkat: perguruanTinggi.akreditasi?.nama ?? null,
            tanggal_berakhir: perguruanTinggi.tanggal_berakhir_akreditasi,
         },
         ...ringkasAkreditasi(akreditasi.prodi, hariIni),
      },
      penerimaan: {
         ...penerimaan,
         pembanding: periodeLalu && { nama: periodeLalu.nama, ...penerimaanLalu },
         per_prodi: urutkanPeminatProdi(peminatProdi.pilihanPertama, peminatProdi.prodi),
         periode_terakhir: penerimaanTerakhir && { id_periode: Number(penerimaanTerakhir.id_periode), nama: penerimaanTerakhir.nama },
      },
      dosen: { ...pengajaran, rasio_mahasiswa: aktif > 0 ? rasio(aktif, pengajaran.dosen) : null },
      lulusan: ringkasLulusan(lulusan.filter((item) => Number(item.id_periode_keluar) === lingkup.id_periode)),
      lulusan_tahunan: ringkasLulusanTahunan(lulusan, prodi, lingkup.id_periode),
      pembelajaran: ringkasPembelajaran(pembelajaran.jumlah, pembelajaran.kelas),
      kehadiran: ringkasKehadiran(kehadiran),
   };
}

/** `null` bila periode tidak ada. */
export async function getDetailMahasiswaService(prisma: PrismaClient, lingkup: Lingkup) {
   const periode = await getPeriode(prisma, lingkup.id_periode);
   if (!periode) return null;

   const lingkupLalu = { ...lingkup, id_periode: periodeSebelumnya(lingkup.id_periode) };
   const [prodi, data, dataLalu, periodeLalu, mutasi, prestasi] = await Promise.all([
      getProdiMahasiswa(prisma, lingkup),
      getDataMahasiswa(prisma, lingkup),
      getDataMahasiswa(prisma, lingkupLalu),
      getPeriode(prisma, lingkupLalu.id_periode),
      getMutasi(prisma, lingkup),
      getPrestasi(prisma, lingkup),
   ]);
   const { per_prodi, ...ringkasan } = ringkasMahasiswa(prodi, data, lingkup.id_periode);
   const lalu = ringkasMahasiswa(prodi, dataLalu, lingkupLalu.id_periode);

   return {
      periode: { id_periode: Number(periode.id_periode), nama: periode.nama },
      ringkasan,
      periode_lalu: periodeLalu && { nama: periodeLalu.nama, ips: lalu.ips, ipk: lalu.ipk, melebihi_batas: lalu.melebihi_batas },
      per_prodi,
      mutasi: ringkasMutasi(prodi, mutasi.jenis, mutasi.keluar),
      prestasi: ringkasPrestasi(prodi, prestasi),
   };
}

/** `null` bila periode tidak ada. */
export async function getDetailPerkuliahanService(prisma: PrismaClient, lingkup: Lingkup) {
   const periode = await getPeriode(prisma, lingkup.id_periode);
   if (!periode) return null;

   const lingkupLalu = { ...lingkup, id_periode: periodeSebelumnya(lingkup.id_periode) };
   const [prodi, data, dataLalu, periodeLalu] = await Promise.all([
      getProdiMahasiswa(prisma, lingkup),
      getDataPerkuliahan(prisma, lingkup),
      getDataPerkuliahan(prisma, lingkupLalu),
      getPeriode(prisma, lingkupLalu.id_periode),
   ]);

   return {
      periode: { id_periode: Number(periode.id_periode), nama: periode.nama },
      pekan_berjalan: pekanBerjalan(data.sesi, hariIniWib()),
      ...ringkasPerkuliahan(prodi, data),
      periode_lalu: periodeLalu && { nama: periodeLalu.nama, ringkasan: ringkasPerkuliahan(prodi, dataLalu).ringkasan },
      per_pekan: ringkasPekan(data.sesi),
   };
}

/** `null` bila periode tidak ada. Bila Feeder gagal, AKM Siakad tetap dikirim dan AKM Feeder bernilai null. */
export async function getDetailPelaporanService(prisma: PrismaClient, lingkup: Lingkup, log: FastifyBaseLogger) {
   const [periode, data] = await Promise.all([getPeriode(prisma, lingkup.id_periode), getDataPelaporan(prisma, lingkup)]);
   if (!periode) return null;

   const akmFeeder = await hitungAkmFeeder(lingkup.id_periode, data.idFeeder).catch((error: Error) => {
      log.warn({ error: error.message }, "AKM Feeder tidak bisa dihitung");
      return null;
   });

   return { periode: { id_periode: Number(periode.id_periode), nama: periode.nama }, ...ringkasPelaporan(data, akmFeeder) };
}

/** `null` bila periode tidak ada. `live` selalu memakai periode pendaftaran yang aktif, bukan periode pada filter. */
export async function getDetailPenerimaanService(prisma: PrismaClient, lingkup: Lingkup) {
   const [periode, aktif] = await Promise.all([getPeriode(prisma, lingkup.id_periode), getPeriodePendaftaranAktif(prisma, hariIniWib())]);
   if (!periode) return null;

   const [data, live] = await Promise.all([
      getDataPenerimaan(prisma, lingkup),
      aktif && getTindakLanjut(prisma, { ...lingkup, id_periode: Number(aktif.id_periode) }),
   ]);
   const { tahap, prodi } = data;

   return {
      periode: { id_periode: Number(periode.id_periode), nama: periode.nama },
      tahap,
      live: aktif && live && { periode: aktif.nama, ...live },
      kuota: ringkasKuota(prodi, data.kuota, data.daftarUlang),
      ...ringkasPeriodePendaftaran(data.periodePendaftaran, data.calonPerPeriode),
      peminat_prodi: ringkasProdi(prodi, data.semuaPilihan),
      jenjang: ringkasJenjang(prodi, data.pilihanPertama),
      ...ringkasAsal(data.asal, tahap.pendaftar),
      pembayaran: ringkasPembayaran(data.tagihan, tahap.pendaftar),
   };
}

/** `null` bila periode tidak ada. Mencakup seluruh tahun akademik dari periode terpilih. */
export async function getDetailLulusanService(prisma: PrismaClient, lingkup: Lingkup) {
   const [periode, lulusan] = await Promise.all([getPeriode(prisma, lingkup.id_periode), getLulusan(prisma, lingkup)]);
   if (!periode) return null;

   return ringkasLulusanProdi(lulusan, lingkup.id_periode);
}
