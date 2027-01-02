import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../../generated/prisma/client";
import { formatTanggal } from "../../../helpers/date";
import { getIdPeriodeAktif } from "../../../helpers/periode";
import { getJadwalRutin, toPertemuan } from "../../../helpers/pertemuan";
import { formatProgramStudi } from "../../../helpers/program-studi";
import { sendNotFound, sendUnauthorized } from "../../../helpers/respons";
import {
   getAllRepository,
   getDetailRepository,
   getJumlahPesertaRepository,
   getKomposisiNilaiRepository,
   getKuesionerRepository,
   getRpsRepository,
} from "./repository";

type Daftar = Awaited<ReturnType<typeof getAllRepository>>[number];
type Detail = NonNullable<Awaited<ReturnType<typeof getDetailRepository>>>;
type KomposisiNilai = Awaited<ReturnType<typeof getKomposisiNilaiRepository>>;
type Kuesioner = Awaited<ReturnType<typeof getKuesionerRepository>>;
type Rps = Awaited<ReturnType<typeof getRpsRepository>>;
type Jadwal = Detail["kelas_kuliah_jadwal"][number];

const toDaftar = (kelas: Daftar, peserta: number) => ({
   id: kelas.id,
   nama: kelas.nama,
   kapasitas: Number(kelas.kapasitas),
   peserta,
   semester: Number(kelas.matakuliah_kurikulum.semester),
   status_matakuliah: kelas.matakuliah_kurikulum.status,
   mode_kelas: kelas.mode_kelas.nama,
   mbkm: kelas.is_mbkm === "IYA",
   tahun_kurikulum: Number(kelas.tahun_kurikulum.tahun),
   matakuliah: kelas.matakuliah,
   program_studi: formatProgramStudi(kelas.program_studi),
   dosen: kelas.kelas_kuliah_dosen_pengajar,
   jadwal: getJadwalRutin(kelas.kelas_kuliah_jadwal.map(toPertemuan)),
   nilai_dikunci: kelas.kunci_nilai === "IYA",
});

const isHadir = ({ status_hadir }: Jadwal["presensi_mahasiswa"][number]) => status_hadir?.terhitung_hadir === "IYA";

/** `presensi` berisi status tiap peserta menurut NIM. Mahasiswa yang sudah keluar dari kelas tidak dihitung. */
const toPertemuanKelas = (jadwal: Jadwal, nimPeserta: Map<string, string>) => {
   const presensi = jadwal.presensi_mahasiswa.filter((item) => nimPeserta.has(item.id_riwayat_pendidikan));

   return {
      ...toPertemuan(jadwal),
      rencana_materi: jadwal.rencana_materi,
      realisasi_materi: jadwal.realisasi_materi,
      hadir: presensi.filter(isHadir).length,
      presensi: Object.fromEntries(
         presensi.map((item) => [nimPeserta.get(item.id_riwayat_pendidikan), item.status_hadir?.nama ?? null]),
      ),
   };
};

/** `rincian` berisi nilai tiap komponen menurut id rencana evaluasinya. */
const toNilai = ({ nilai_detail, nilai_angka, nilai_huruf, is_lulus }: Detail["krs_detail"][number]) => {
   const rincian = (Array.isArray(nilai_detail) ? nilai_detail : []) as Array<{ id_rencana_evaluasi: string; nilai: number | string }>;

   return {
      rincian: Object.fromEntries(rincian.map((item) => [item.id_rencana_evaluasi, Number(item.nilai)])),
      angka: nilai_angka === null ? null : Number(nilai_angka),
      huruf: nilai_huruf,
      lulus: is_lulus && is_lulus === "LULUS",
   };
};

/** `dihitung` adalah pertemuan yang masuk persentase presensi. */
const toPeserta = (krsDetail: Detail["krs_detail"][number], dihitung: Jadwal[]) => {
   const { status, riwayat_pendidikan } = krsDetail.krs;

   return {
      id: krsDetail.id,
      nim: riwayat_pendidikan.nim,
      nama: riwayat_pendidikan.mahasiswa?.nama_mahasiswa ?? null,
      program_studi: formatProgramStudi(riwayat_pendidikan.program_studi),
      // Empat digit pertama id periode adalah tahunnya: 20241 berarti 2024 ganjil.
      angkatan: Math.floor(Number(riwayat_pendidikan.id_periode_masuk) / 10),
      status_krs: status,
      presensi: {
         hadir: dihitung.filter((jadwal) =>
            jadwal.presensi_mahasiswa.some((item) => item.id_riwayat_pendidikan === riwayat_pendidikan.id && isHadir(item)),
         ).length,
         total: dihitung.length,
      },
      nilai: toNilai(krsDetail),
   };
};

const toSebaranProdi = (sebaran: Detail["sebaran_kelas"]) => {
   const fakultas = new Map<string, string[]>();

   for (const { program_studi } of sebaran) {
      const nama = program_studi.fakultas.nama;
      fakultas.set(nama, [...(fakultas.get(nama) ?? []), formatProgramStudi(program_studi)]);
   }

   return [...fakultas].map(([nama, program_studi]) => ({ fakultas: nama, program_studi }));
};

const toKuesioner = ({ pertanyaan, pilihan }: Kuesioner) => ({
   pilihan: pilihan.map((item) => ({ ...item, nilai: Number(item.nilai) })),
   kategori: [...Map.groupBy(pertanyaan, (item) => item.kategori_edom.nama)].map(([nama, daftar]) => ({
      nama,
      pertanyaan: daftar.map((item) => ({ id: item.id, pertanyaan: item.pertanyaan })),
   })),
});

/** Sesi yang berurutan diringkas: 1, 2, 3, 5 menjadi "1-3, 5". */
const formatSesi = (sesi: number[]): string | null => {
   const rentang: Array<[awal: number, akhir: number]> = [];

   for (const nomor of sesi) {
      const terakhir = rentang.at(-1);

      if (terakhir?.[1] === nomor - 1) {
         terakhir[1] = nomor;
      } else {
         rentang.push([nomor, nomor]);
      }
   }

   return rentang.map(([awal, akhir]) => (awal === akhir ? awal : `${awal}-${akhir}`)).join(", ") || null;
};

const toDosen = (
   { metode_pembelajaran: _, ...dosen }: Detail["kelas_kuliah_dosen_pengajar"][number],
   jadwal: Detail["kelas_kuliah_jadwal"],
) => {
   const pertemuan = jadwal.filter((item) => item.id_kelas_kuliah_dosen_pengajar === dosen.id).map(toPertemuan);

   return { ...dosen, jadwal: getJadwalRutin(pertemuan), sesi: formatSesi(pertemuan.map((item) => item.sesi)) };
};

const toDetail = (kelas: Detail, komposisi: KomposisiNilai, kuesioner: Kuesioner, rps: Rps) => {
   const nimPeserta = new Map(kelas.krs_detail.map(({ krs: { riwayat_pendidikan } }) => [riwayat_pendidikan.id, riwayat_pendidikan.nim]));
   const dihitung = kelas.kelas_kuliah_jadwal.filter((item) => item.jenis_pertemuan.masuk_persentase_presensi === "IYA");

   return {
      id: kelas.id,
      nama: kelas.nama,
      kapasitas: Number(kelas.kapasitas),
      jumlah_pertemuan: Number(kelas.jumlah_pertemuan),
      tanggal_mulai: kelas.tanggal_mulai && formatTanggal(kelas.tanggal_mulai),
      tanggal_selesai: kelas.tanggal_selesai && formatTanggal(kelas.tanggal_selesai),
      periode: kelas.periode.nama,
      matakuliah: kelas.matakuliah,
      program_studi: formatProgramStudi(kelas.program_studi),
      semester: Number(kelas.matakuliah_kurikulum.semester),
      tahun_kurikulum: Number(kelas.tahun_kurikulum.tahun),
      sistem_kuliah: kelas.sistem_kuliah.nama,
      mode_kelas: kelas.mode_kelas.nama,
      lingkup_kelas: kelas.lingkup_kelas.nama,
      mbkm: kelas.is_mbkm === "IYA",
      kontrak_kuliah: kelas.kontrak_kuliah,
      nilai_dikunci: kelas.kunci_nilai === "IYA",
      komposisi_nilai: komposisi.map(({ id, bobot, unsur_nilai }) => ({ id, nama: unsur_nilai.nama, bobot: Number(bobot) })),
      kuesioner: toKuesioner(kuesioner),
      rps,
      metode_pengajaran: [...new Set(kelas.kelas_kuliah_dosen_pengajar.map((item) => item.metode_pembelajaran.nama))],
      dosen: kelas.kelas_kuliah_dosen_pengajar.map((dosen) => toDosen(dosen, kelas.kelas_kuliah_jadwal)),
      jadwal: getJadwalRutin(kelas.kelas_kuliah_jadwal.map(toPertemuan)),
      sebaran_program_studi: toSebaranProdi(kelas.sebaran_kelas),
      peserta: kelas.krs_detail.map((item) => toPeserta(item, dihitung)),
      pertemuan: kelas.kelas_kuliah_jadwal.map((item) => toPertemuanKelas(item, nimPeserta)),
   };
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
   }

   const query = request.query as { id_periode?: number };
   const idPeriode = query.id_periode ?? (await getIdPeriodeAktif(prisma));
   const results = idPeriode ? await getAllRepository(prisma, { nip, id_periode: idPeriode }) : [];
   const jumlahPeserta = await getJumlahPesertaRepository(
      prisma,
      results.map((kelas) => kelas.id),
   );
   const peserta = new Map(jumlahPeserta.map((item) => [item.id_kelas_kuliah, item._count]));

   return reply.send({
      success: true,
      data: results.map((kelas) => toDaftar(kelas, peserta.get(kelas.id) ?? 0)),
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
   }

   const { id } = request.params as { id: string };
   const data = await getDetailRepository(prisma, { nip, id });

   if (!data) {
      return sendNotFound(reply);
   }

   const [komposisi, kuesioner, rps] = await Promise.all([
      getKomposisiNilaiRepository(prisma, data),
      getKuesionerRepository(prisma, { id_periode: data.id_periode, id_tingkat_pend: data.program_studi.id_jenjang_pend }),
      getRpsRepository(prisma, data),
   ]);

   return reply.send({
      success: true,
      data: toDetail(data, komposisi, kuesioner, rps),
   });
};
