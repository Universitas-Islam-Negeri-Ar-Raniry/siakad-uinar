import type { PrismaClient } from "../../../../generated/prisma/client";
import {
   hariIniWib,
   rasio,
   ringkasAkreditasi,
   ringkasKehadiran,
   ringkasLulusan,
   ringkasLulusanTahunan,
   ringkasMahasiswaPerProdi,
   ringkasPembelajaran,
   statusPeriode,
   urutkanPeminatProdi,
} from "./hitung";
import {
   getAkreditasi,
   getFilterOptions,
   getKehadiran,
   getLulusan,
   getMahasiswa,
   getMahasiswaPerProdi,
   getPembelajaran,
   getPeminatProdi,
   getPenerimaan,
   getPengajaran,
   getPeriode,
   getPeriodePenerimaanTerakhir,
   type Lingkup,
} from "./repository";

const ID_STATUS_AKTIF = "A";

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
      mahasiswaPerProdi,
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
      getMahasiswaPerProdi(prisma, lingkup),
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
         per_prodi: ringkasMahasiswaPerProdi(mahasiswaPerProdi.prodi, mahasiswaPerProdi.jumlah),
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
      lulusan_tahunan: ringkasLulusanTahunan(lulusan, mahasiswaPerProdi.prodi, lingkup.id_periode),
      pembelajaran: ringkasPembelajaran(pembelajaran.jumlah, pembelajaran.kelas),
      kehadiran: ringkasKehadiran(kehadiran),
   };
}
