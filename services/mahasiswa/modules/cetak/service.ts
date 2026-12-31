import type { FastifyReply, FastifyRequest } from "fastify";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import type { PrismaClient } from "../../../../generated/prisma/client";
import { buatPdf } from "../../../lib/pdf";
import { formatJam } from "../../helpers/date";
import { getRiwayatKrsRepository } from "../akademik/riwayat-krs/repository";
import { getKartuHasilStudiRepository } from "../hasil-studi/kartu-hasil-studi/repository";
import { susunTranskrip } from "../hasil-studi/transkrip/service";
import { dokumenKhs, dokumenKrs, dokumenTranskrip, type Pejabat } from "./dokumen";
import { getIdentitasRepository, getPembimbingRepository } from "./repository";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<FastifyReply>;

const STATUS_KRS = { DRAFT: "Draft", PENGAJUAN: "Menunggu persetujuan pembimbing", DISETUJUI: "Disetujui" } as const;

const gagal = (reply: FastifyReply, status: 401 | 404 | 409, message: string) => reply.status(status).send({ success: false, message });

const desimal = (nilai: unknown) => (nilai === null || nilai === undefined || nilai === "" ? "-" : Number(nilai).toFixed(2));
const huruf = (nilai: string | null) => nilai?.trim() || "-";

const tanggalCetak = () => new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(new Date());

/** Kolom `date` tersimpan tengah malam UTC. */
const namaHari = (tanggal: Date | string) => new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "UTC" }).format(new Date(tanggal));

const pejabat = (nama: string | null | undefined, nip: string | null | undefined): Pejabat => (nama ? { nama, nip: nip ?? "" } : null);

const periodeDiminta = (request: FastifyRequest) => (request.query as { id_periode: number }).id_periode;

/** Identitas selalu dari sesi login, bukan dari parameter, supaya mahasiswa tidak bisa mencetak dokumen orang lain. */
const muatMahasiswa = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;
   if (!nim) return gagal(reply, 401, "Sesi login tidak valid"), null;

   const data = await getIdentitasRepository(prisma, nim);
   if (!data) return gagal(reply, 404, "Data mahasiswa tidak ditemukan"), null;

   const { program_studi } = data;
   return {
      id: data.id,
      ketua: program_studi.pejabat_program_studi,
      umum: {
         identitas: {
            nama: data.mahasiswa?.nama_mahasiswa ?? "-",
            nim: data.nim,
            prodi: program_studi.nama,
            jenjang: program_studi.tingkat_pend.jenjang,
            fakultas: program_studi.fakultas.nama,
         },
         tanggal_cetak: tanggalCetak(),
      },
   };
};

const kirimPdf = async (reply: FastifyReply, nama: string, dokumen: TDocumentDefinitions) =>
   reply
      .header("Content-Type", "application/pdf")
      .header("Content-Disposition", `inline; filename="${nama.replace(/[^\w.-]/g, "_")}"`)
      .header("Cache-Control", "no-store")
      .send(await buatPdf(dokumen));

export const cetakKhsService: Handler = async (prisma, request, reply) => {
   const mhs = await muatMahasiswa(prisma, request, reply);
   if (!mhs) return reply;

   const id_periode = periodeDiminta(request);
   const khs = (await getKartuHasilStudiRepository(prisma, mhs.id)).find((item) => Number(item.id_periode) === id_periode);
   if (!khs) return gagal(reply, 404, "Kartu hasil studi pada periode ini tidak ditemukan");

   const matakuliah = khs.krs_detail.map((item) => ({
      kode: item.kelas_kuliah.matakuliah.kode,
      nama: item.kelas_kuliah.matakuliah.nama,
      sks: Number(item.kelas_kuliah.matakuliah.sks),
      huruf: huruf(item.nilai_huruf),
      indeks: desimal(item.nilai_indeks),
      bobot: desimal(item.nilai_bobot),
   }));

   return await kirimPdf(
      reply,
      `KHS-${mhs.umum.identitas.nim}-${id_periode}.pdf`,
      dokumenKhs({
         ...mhs.umum,
         periode: khs.periode.nama,
         semester: khs.status_semester?.semester ? String(Number(khs.status_semester.semester)) : "-",
         matakuliah,
         total_sks: matakuliah.reduce((total, item) => total + item.sks, 0),
         total_bobot: khs.krs_detail.reduce((total, item) => total + Number(item.nilai_bobot ?? 0), 0).toFixed(2),
         ips: desimal(khs.status_semester?.ips),
         ipk: desimal(khs.status_semester?.ipk),
         ketua_prodi: pejabat(mhs.ketua?.nama_ketua, mhs.ketua?.ketua),
      }),
   );
};

export const cetakKrsService: Handler = async (prisma, request, reply) => {
   const mhs = await muatMahasiswa(prisma, request, reply);
   if (!mhs) return reply;

   const id_periode = periodeDiminta(request);
   const krs = (await getRiwayatKrsRepository(prisma, mhs.id)).find((item) => Number(item.id_periode) === id_periode);
   if (!krs) return gagal(reply, 404, "KRS pada periode ini tidak ditemukan");

   const status = krs.status ?? "DRAFT";
   if (status === "DRAFT") return gagal(reply, 409, "KRS masih draft. Ajukan KRS terlebih dahulu sebelum mencetak.");

   const pembimbing = await getPembimbingRepository(prisma, mhs.id, id_periode);
   const kelas = krs.krs_detail.map(({ kelas_kuliah }) => {
      const jadwal = kelas_kuliah.kelas_kuliah_jadwal[0];
      return {
         kode: kelas_kuliah.matakuliah.kode,
         nama: kelas_kuliah.matakuliah.nama,
         kelas: kelas_kuliah.nama,
         sks: Number(kelas_kuliah.matakuliah.sks),
         jadwal: jadwal?.tanggal
            ? `${namaHari(jadwal.tanggal)}, ${formatJam(jadwal.jam_mulai?.waktu)}-${formatJam(jadwal.jam_selesai?.waktu)}`
            : "-",
         dosen: kelas_kuliah.kelas_kuliah_dosen_pengajar[0]?.nama_dosen_pengajar ?? "-",
      };
   });

   return await kirimPdf(
      reply,
      `KRS-${mhs.umum.identitas.nim}-${id_periode}.pdf`,
      dokumenKrs({
         ...mhs.umum,
         periode: krs.periode.nama,
         status: STATUS_KRS[status],
         kelas,
         total_sks: kelas.reduce((total, item) => total + item.sks, 0),
         pembimbing: pejabat(pembimbing?.nama, pembimbing?.nip),
      }),
   );
};

export const cetakTranskripService: Handler = async (prisma, request, reply) => {
   const mhs = await muatMahasiswa(prisma, request, reply);
   if (!mhs) return reply;

   const { matakuliah, ringkasan } = await susunTranskrip(prisma, mhs.id);
   if (matakuliah.length === 0) return gagal(reply, 404, "Belum ada mata kuliah pada transkrip");

   return await kirimPdf(
      reply,
      `Transkrip-sementara-${mhs.umum.identitas.nim}.pdf`,
      dokumenTranskrip({
         ...mhs.umum,
         matakuliah: matakuliah.map((item) => ({
            kode: item.kode,
            nama: item.nama,
            semester: String(Number(item.semester)),
            sks: Number(item.sks),
            huruf: huruf(item.nilai_huruf),
            indeks: desimal(item.nilai_indeks),
            bobot: desimal(item.nilai_bobot),
         })),
         total_sks: ringkasan.total_sks,
         sks_lulus: ringkasan.sks_lulus,
         total_bobot: ringkasan.total_bobot.toFixed(2),
         ipk: ringkasan.ipk.toFixed(2),
      }),
   );
};
