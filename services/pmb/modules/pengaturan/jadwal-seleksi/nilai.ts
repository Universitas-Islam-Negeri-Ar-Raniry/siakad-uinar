import type { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { forgetByPattern } from "../../../helpers/redis/cache";
import { POLA_CACHE_KELULUSAN } from "../../kelulusan/aturan";
import { bacaBarisImpor, bacaImporNilai, templatNilai, type BarisNilai } from "../../kelulusan/excel";
import { getPenetapanRepository } from "../../kelulusan/repository";
import { jamRentang, tanggalPanjang } from "../../kartu-peserta/dokumen";
import { getIdPesertaLayakRepository } from "./ruang";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;
type Db = PrismaClient | Prisma.TransactionClient;
type Params = { id_jadwal_seleksi_pendaftaran: string };
type BodyNilai = { data: { id_pendaftar: string; hadir: "IYA" | "TIDAK"; nilai: number | null }[] };

const UKURAN_IMPOR_MAKS = 2 * 1024 * 1024;
const uuid = { type: "string", format: "uuid" } as const;
const paramsJadwal = { type: "object", required: ["id_jadwal_seleksi_pendaftaran"], properties: { id_jadwal_seleksi_pendaftaran: uuid } };

/** Schema route Nilai per jadwal; dipasang di controller jadwal seleksi. */
export const schemaNilai = {
   jadwal: { params: paramsJadwal },
   simpan: {
      params: paramsJadwal,
      body: {
         type: "object",
         required: ["data"],
         additionalProperties: false,
         properties: {
            data: {
               type: "array",
               minItems: 1,
               items: {
                  type: "object",
                  required: ["id_pendaftar", "hadir", "nilai"],
                  additionalProperties: false,
                  properties: {
                     id_pendaftar: uuid,
                     hadir: { type: "string", enum: ["IYA", "TIDAK"] },
                     nilai: { type: ["number", "null"], minimum: 0, maximum: 100 },
                  },
               },
            },
         },
      },
   },
};

const gagal = (reply: FastifyReply, status: number, message: string, extra: Record<string, unknown> = {}) =>
   reply.status(status).send({ success: false, message, ...extra });
const lupakanCache = async () => {
   await Promise.all(POLA_CACHE_KELULUSAN.map((pola) => forgetByPattern(pola)));
};

const getJadwalNilaiRepository = async (prisma: Db, id: string) =>
   await prisma.jadwal_seleksi_pendaftaran.findUnique({
      where: { id },
      select: {
         id: true,
         id_periode_pendaftaran: true,
         id_jenis_program_periode_pendaftaran: true,
         tanggal_mulai: true,
         tanggal_selesai: true,
         jam_mulai: true,
         jam_selesai: true,
         periode_pendaftaran: { select: { periode: { select: { nama: true } }, jalur_pendaftaran: { select: { nama: true } } } },
         seleksi_pendaftaran: { select: { jenis_seleksi: { select: { kode: true, nama: true, kelulusan: true, wajib_mengikuti: true } } } },
         jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
      },
   });

type JadwalNilai = NonNullable<Awaited<ReturnType<typeof getJadwalNilaiRepository>>>;

/** Tahapan yang dinilai atau wajib diikuti; selain itu halaman Nilai tidak berlaku. */
const pakaiNilai = (j: JadwalNilai) => j.seleksi_pendaftaran.jenis_seleksi.kelulusan === "nilai" || j.seleksi_pendaftaran.jenis_seleksi.wajib_mengikuti === "IYA";

/** Peserta layak jadwal (urut kode) dengan ruang dan nilai tersimpannya. */
const getPesertaNilaiRepository = async (prisma: Db, jadwal: JadwalNilai) => {
   const layak = await getIdPesertaLayakRepository(prisma, jadwal);
   if (layak.length === 0) return [];
   const rows = await prisma.pendaftar.findMany({
      where: { id: { in: layak } },
      select: {
         id: true,
         kode_pendaftar: true,
         nama_mahasiswa: true,
         peserta_ruang_seleksi: {
            where: { id_jadwal_seleksi_pendaftaran: jadwal.id },
            select: { ruang_jadwal_seleksi: { select: { ruang_kuliah: { select: { kode: true, nama: true } } } } },
         },
         nilai_seleksi_pendaftar: { where: { id_jadwal_seleksi_pendaftaran: jadwal.id }, select: { hadir: true, nilai: true } },
      },
      orderBy: { kode_pendaftar: "asc" },
   });
   return rows.map((p) => {
      const ruang = p.peserta_ruang_seleksi[0]?.ruang_jadwal_seleksi.ruang_kuliah;
      const nilai = p.nilai_seleksi_pendaftar[0];
      return {
         id_pendaftar: p.id,
         kode: p.kode_pendaftar ?? "",
         nama: p.nama_mahasiswa,
         ruang: ruang ? [ruang.kode, ruang.nama].filter(Boolean).join(" — ") : null,
         hadir: nilai ? nilai.hadir === "IYA" : true,
         nilai: nilai?.nilai === null || nilai?.nilai === undefined ? null : Number(nilai.nilai),
         tersimpan: Boolean(nilai),
      };
   });
};

/** Muat jadwal dan cek aturan mutasi; mengirim galat dan mengembalikan null bila ditolak. */
const muatJadwalUntukUbah = async (prisma: Db, request: FastifyRequest, reply: FastifyReply) => {
   const { id_jadwal_seleksi_pendaftaran: id } = request.params as Params;
   const jadwal = await getJadwalNilaiRepository(prisma, id);
   if (!jadwal) return gagal(reply, 404, "Data jadwal seleksi tidak ditemukan."), null;
   if (!pakaiNilai(jadwal)) return gagal(reply, 409, "Tahapan ini tidak memakai nilai."), null;
   const penetapan = await getPenetapanRepository(prisma, jadwal.id_jenis_program_periode_pendaftaran);
   if (penetapan?.terkunci) return gagal(reply, 409, "Nilai terkunci karena kelulusan sudah diumumkan."), null;
   return jadwal;
};

const simpanNilaiRepository = async (prisma: PrismaClient, id_jadwal: string, data: { id_pendaftar: string; hadir: boolean; nilai: number | null }[], user?: string) =>
   await prisma.$transaction(
      data.map((d) => {
         const isi = { hadir: d.hadir ? ("IYA" as const) : ("TIDAK" as const), nilai: d.hadir ? d.nilai : null, user_modified: user };
         return prisma.nilai_seleksi_pendaftar.upsert({
            where: { id_jadwal_seleksi_pendaftaran_id_pendaftar: { id_jadwal_seleksi_pendaftaran: id_jadwal, id_pendaftar: d.id_pendaftar } },
            create: { id_jadwal_seleksi_pendaftaran: id_jadwal, id_pendaftar: d.id_pendaftar, ...isi },
            update: { ...isi, update_at: new Date() },
         });
      }),
   );

const NILAI_BENTROK = "Nilai sedang disimpan admin lain. Muat ulang lalu coba lagi.";

/** Simpan pertama yang bersamaan dari dua admin bisa bentrok di unique (jadwal, pendaftar); jadikan 409, bukan 500. */
const simpanAtauBentrok = async (...args: Parameters<typeof simpanNilaiRepository>): Promise<boolean> => {
   try {
      await simpanNilaiRepository(...args);
      return true;
   } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return false;
      throw error;
   }
};

/** Info jadwal, status kunci, peserta dengan hadir/nilai, dan ringkasan. */
export const getNilaiService: Handler = async (prisma, request, reply) => {
   const { id_jadwal_seleksi_pendaftaran: id } = request.params as Params;
   const jadwal = await getJadwalNilaiRepository(prisma, id);
   if (!jadwal) return gagal(reply, 404, "Data jadwal seleksi tidak ditemukan.");

   const [peserta, penetapan] = await Promise.all([
      getPesertaNilaiRepository(prisma, jadwal),
      getPenetapanRepository(prisma, jadwal.id_jenis_program_periode_pendaftaran),
   ]);
   const tidak_hadir = peserta.filter((p) => !p.hadir).length;
   // Tahapan kehadiran saja (kelulusan bukan nilai): peserta hadir dianggap sudah terisi.
   const bernilai = jadwal.seleksi_pendaftaran.jenis_seleksi.kelulusan === "nilai";
   const dinilai = peserta.filter((p) => p.hadir && (!bernilai || p.nilai !== null)).length;

   return reply.send({
      success: true,
      data: {
         jadwal: {
            id: jadwal.id,
            periode: `${jadwal.periode_pendaftaran.jalur_pendaftaran.nama} — ${jadwal.periode_pendaftaran.periode.nama}`,
            tahapan: jadwal.seleksi_pendaftaran.jenis_seleksi.nama,
            jenis_program: jadwal.jenis_program_periode_pendaftaran.jenis_program.nama,
            tanggal: tanggalPanjang(jadwal.tanggal_mulai, jadwal.tanggal_selesai),
            jam: jamRentang(jadwal.jam_mulai, jadwal.jam_selesai),
            kelulusan: jadwal.seleksi_pendaftaran.jenis_seleksi.kelulusan,
            wajib: jadwal.seleksi_pendaftaran.jenis_seleksi.wajib_mengikuti === "IYA",
            pakai_nilai: pakaiNilai(jadwal),
            terkunci: penetapan?.terkunci ?? false,
         },
         peserta: peserta.map(({ tersimpan: _tersimpan, ...p }) => p),
         ringkasan: { peserta: peserta.length, dinilai, tidak_hadir, belum_diisi: peserta.length - dinilai - tidak_hadir },
      },
   });
};

/** Simpan hadir/nilai beberapa peserta sekaligus; satu id bukan peserta membatalkan semuanya. */
export const simpanNilaiService: Handler = async (prisma, request, reply) => {
   const jadwal = await muatJadwalUntukUbah(prisma, request, reply);
   if (!jadwal) return reply;

   const { data } = request.body as BodyNilai;
   const layak = new Set(await getIdPesertaLayakRepository(prisma, jadwal));
   const errors = Object.fromEntries(data.filter((d) => !layak.has(d.id_pendaftar)).map((d) => [d.id_pendaftar, "Bukan peserta jadwal ini."]));
   if (Object.keys(errors).length > 0) return gagal(reply, 422, "Validasi gagal", { errors });

   const tersimpan = await simpanAtauBentrok(
      prisma,
      jadwal.id,
      data.map((d) => ({ id_pendaftar: d.id_pendaftar, hadir: d.hadir === "IYA", nilai: d.nilai === null ? null : Math.round(d.nilai * 100) / 100 })),
      request.user?.preferred_username,
   );
   if (!tersimpan) return gagal(reply, 409, NILAI_BENTROK);
   await lupakanCache();
   return reply.send({ success: true, message: `${data.length} nilai disimpan.` });
};

/** Templat Excel berisi peserta jadwal dan nilai yang sudah tersimpan. */
export const templatNilaiService: Handler = async (prisma, request, reply) => {
   const { id_jadwal_seleksi_pendaftaran: id } = request.params as Params;
   const jadwal = await getJadwalNilaiRepository(prisma, id);
   if (!jadwal) return gagal(reply, 404, "Data jadwal seleksi tidak ditemukan.");

   const peserta = await getPesertaNilaiRepository(prisma, jadwal);
   const baris: BarisNilai[] = peserta.map((p) => ({ kode_pendaftar: p.kode, nama: p.nama, ruang: p.ruang, hadir: p.hadir, nilai: p.nilai }));
   const buffer = await templatNilai(jadwal.seleksi_pendaftaran.jenis_seleksi.nama, baris);
   const kode = jadwal.seleksi_pendaftaran.jenis_seleksi.kode.replace(/[^\w-]/g, "_");
   return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", `attachment; filename="nilai-${kode}.xlsx"`)
      .header("Cache-Control", "private, no-store")
      .send(buffer);
};

/** Impor nilai dari .xlsx: semua baris divalidasi dulu; ada galat → tidak ada yang tersimpan. */
export const imporNilaiService: Handler = async (prisma, request, reply) => {
   const jadwal = await muatJadwalUntukUbah(prisma, request, reply);
   if (!jadwal) return reply;
   if (!request.isMultipart()) return gagal(reply, 400, "Pilih berkas Excel (.xlsx) yang akan diimpor.");

   const file = await request.file({ limits: { fileSize: UKURAN_IMPOR_MAKS } });
   if (!file) return gagal(reply, 400, "Pilih berkas Excel (.xlsx) yang akan diimpor.");

   let buffer: Buffer;
   try {
      buffer = await file.toBuffer();
   } catch (error) {
      if ((error as { code?: string }).code === "FST_REQ_FILE_TOO_LARGE") return gagal(reply, 400, "Ukuran berkas impor maksimal 2 MB.");
      throw error;
   }

   let mentah;
   try {
      mentah = await bacaImporNilai(buffer);
   } catch {
      return gagal(reply, 400, "Berkas bukan Excel (.xlsx) yang dapat dibaca.");
   }

   const peserta = await getPesertaNilaiRepository(prisma, jadwal);
   const hasil = bacaBarisImpor(mentah, new Map(peserta.map((p) => [p.kode, p.id_pendaftar])));
   if (!hasil.ok) return gagal(reply, 422, "Impor dibatalkan; perbaiki baris berikut.", { galat: hasil.galat });
   if (hasil.data.length === 0) return gagal(reply, 422, "Tidak ada nilai baru di berkas; sel nilai kosong dilewati.", { galat: [] });

   if (!(await simpanAtauBentrok(prisma, jadwal.id, hasil.data, request.user?.preferred_username))) return gagal(reply, 409, NILAI_BENTROK);
   await lupakanCache();
   return reply.send({ success: true, message: `${hasil.data.length} nilai diimpor.` });
};
