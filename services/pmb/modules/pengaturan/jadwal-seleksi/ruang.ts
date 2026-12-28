import type { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { forgetByPattern } from "../../../helpers/redis/cache";
import { buatPdf } from "../../../lib/pdf";
import { bagiPeserta, POLA_CACHE_RUANG } from "../../kartu-peserta/aturan";
import { dokumenDaftarHadir, jamRentang, tanggalPanjang } from "../../kartu-peserta/dokumen";
import { ambilFotoDrive } from "../../pendaftar/foto";
import { getIdPendaftarByStatusVerifikasiRepository } from "../../pendaftar/repository";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;
type Db = PrismaClient | Prisma.TransactionClient;
type Params = { id_jadwal_seleksi_pendaftaran: string; id_ruang_jadwal_seleksi: string; id_pendaftar: string };

const uuid = { type: "string", format: "uuid" } as const;
const params = (...kunci: (keyof Params)[]) => ({
   type: "object",
   required: kunci,
   properties: Object.fromEntries(kunci.map((k) => [k, uuid])),
});

/** Schema route Ruang & Peserta; dipasang di controller jadwal seleksi. */
export const schemaRuang = {
   jadwal: { params: params("id_jadwal_seleksi_pendaftaran") },
   ruang: { params: params("id_jadwal_seleksi_pendaftaran", "id_ruang_jadwal_seleksi") },
   peserta: { params: params("id_jadwal_seleksi_pendaftaran", "id_pendaftar") },
   tambahRuang: {
      params: params("id_jadwal_seleksi_pendaftaran"),
      body: {
         type: "object",
         required: ["id_ruang_kuliah"],
         additionalProperties: false,
         properties: { id_ruang_kuliah: { type: "string", format: "uuid" } },
      },
   },
   urutan: {
      params: params("id_jadwal_seleksi_pendaftaran"),
      body: {
         type: "object",
         required: ["urutan"],
         additionalProperties: false,
         properties: { urutan: { type: "array", items: uuid, uniqueItems: true } },
      },
   },
   pindah: {
      params: params("id_jadwal_seleksi_pendaftaran", "id_pendaftar"),
      body: {
         type: "object",
         required: ["id_ruang_jadwal_seleksi"],
         additionalProperties: false,
         properties: { id_ruang_jadwal_seleksi: uuid },
      },
   },
};

const gagal = (reply: FastifyReply, status: number, message: string) => reply.status(status).send({ success: false, message });
const jadwalTidakAda = (reply: FastifyReply) => gagal(reply, 404, "Data jadwal seleksi tidak ditemukan.");
const ambilParams = (request: FastifyRequest) => request.params as Params;

const lupakanCache = async () => {
   await Promise.all(POLA_CACHE_RUANG.map((pola) => forgetByPattern(pola)));
};

const getJadwalRepository = async (prisma: Db, id: string) =>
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
         seleksi_pendaftaran: { select: { jenis_seleksi: { select: { nama: true, menggunakan_ruangan: true } } } },
         jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
      },
   });

type Jadwal = NonNullable<Awaited<ReturnType<typeof getJadwalRepository>>>;

/** Peserta yang memenuhi syarat jadwal: pendaftar periode dan jenis program jadwal, aktif, berkas dan foto TERVERIFIKASI. */
export const getIdPesertaLayakRepository = async (
   prisma: Db,
   jadwal: { id_periode_pendaftaran: string; id_jenis_program_periode_pendaftaran: string },
) => {
   const terverifikasi = await getIdPendaftarByStatusVerifikasiRepository(prisma, "TERVERIFIKASI", jadwal.id_periode_pendaftaran);
   if (terverifikasi.length === 0) return [];
   const rows = await prisma.pendaftar.findMany({
      where: {
         id: { in: terverifikasi },
         id_jenis_program_periode_pendaftaran: jadwal.id_jenis_program_periode_pendaftaran,
         aktif: "IYA",
      },
      select: { id: true },
   });
   return rows.map((row) => row.id);
};

const namaRuang = (ruang: { kode: string; nama: string | null }) => [ruang.kode, ruang.nama].filter(Boolean).join(" — ");

/** Info jadwal, ruang (urut pengisian) beserta terisi/kapasitas, dan jumlah peserta layak yang belum dapat ruang. */
export const getRuangService: Handler = async (prisma, request, reply) => {
   const { id_jadwal_seleksi_pendaftaran: id } = ambilParams(request);
   const jadwal = await getJadwalRepository(prisma, id);
   if (!jadwal) return jadwalTidakAda(reply);

   const [ruang, layak, ditempatkan] = await Promise.all([
      prisma.ruang_jadwal_seleksi.findMany({
         where: { id_jadwal_seleksi_pendaftaran: id },
         select: {
            id: true,
            id_ruang_kuliah: true,
            urutan: true,
            ruang_kuliah: { select: { kode: true, nama: true, kapasitas: true } },
            _count: { select: { peserta_ruang_seleksi: true } },
         },
         orderBy: { urutan: "asc" },
      }),
      getIdPesertaLayakRepository(prisma, jadwal),
      prisma.peserta_ruang_seleksi.findMany({ where: { id_jadwal_seleksi_pendaftaran: id }, select: { id_pendaftar: true } }),
   ]);
   const sudah = new Set(ditempatkan.map((row) => row.id_pendaftar));

   return reply.send({
      success: true,
      data: {
         jadwal: {
            id: jadwal.id,
            periode: `${jadwal.periode_pendaftaran.jalur_pendaftaran.nama} — ${jadwal.periode_pendaftaran.periode.nama}`,
            tahapan: jadwal.seleksi_pendaftaran.jenis_seleksi.nama,
            menggunakan_ruangan: jadwal.seleksi_pendaftaran.jenis_seleksi.menggunakan_ruangan,
            jenis_program: jadwal.jenis_program_periode_pendaftaran.jenis_program.nama,
            tanggal: tanggalPanjang(jadwal.tanggal_mulai, jadwal.tanggal_selesai),
            jam: jamRentang(jadwal.jam_mulai, jadwal.jam_selesai),
         },
         ruang: ruang.map((item) => ({
            id: item.id,
            id_ruang_kuliah: item.id_ruang_kuliah,
            kode: item.ruang_kuliah.kode,
            nama: item.ruang_kuliah.nama,
            kapasitas: Number(item.ruang_kuliah.kapasitas),
            urutan: item.urutan,
            terisi: item._count.peserta_ruang_seleksi,
         })),
         belum_dapat_ruang: layak.filter((idPendaftar) => !sudah.has(idPendaftar)).length,
      },
   });
};

/** Tambah ruang ke jadwal; urutan pengisiannya paling akhir. */
export const tambahRuangService: Handler = async (prisma, request, reply) => {
   const { id_jadwal_seleksi_pendaftaran: id } = ambilParams(request);
   const { id_ruang_kuliah } = request.body as { id_ruang_kuliah: string };

   const [jadwal, ruang, terakhir] = await Promise.all([
      prisma.jadwal_seleksi_pendaftaran.findUnique({ where: { id }, select: { id: true } }),
      prisma.ruang_kuliah.findUnique({ where: { id: id_ruang_kuliah }, select: { id: true } }),
      prisma.ruang_jadwal_seleksi.aggregate({ where: { id_jadwal_seleksi_pendaftaran: id }, _max: { urutan: true } }),
   ]);
   if (!jadwal) return jadwalTidakAda(reply);
   if (!ruang) return gagal(reply, 404, "Ruang kuliah tidak ditemukan.");

   try {
      await prisma.ruang_jadwal_seleksi.create({
         data: {
            id_jadwal_seleksi_pendaftaran: id,
            id_ruang_kuliah,
            urutan: (terakhir._max.urutan ?? 0) + 1,
            user_modified: request.user?.preferred_username,
         },
         select: { id: true },
      });
   } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
         return gagal(reply, 409, "Ruang sudah ditambahkan pada jadwal ini.");
      }
      throw error;
   }

   await lupakanCache();
   return reply.send({ success: true, message: "Ruang berhasil ditambahkan." });
};

/** Hapus ruang dari jadwal; ditolak bila ruang sudah punya peserta. */
export const hapusRuangService: Handler = async (prisma, request, reply) => {
   const p = ambilParams(request);
   const ruang = await prisma.ruang_jadwal_seleksi.findFirst({
      where: { id: p.id_ruang_jadwal_seleksi, id_jadwal_seleksi_pendaftaran: p.id_jadwal_seleksi_pendaftaran },
      select: { id: true, _count: { select: { peserta_ruang_seleksi: true } } },
   });
   if (!ruang) return gagal(reply, 404, "Ruang tidak ditemukan pada jadwal ini.");
   if (ruang._count.peserta_ruang_seleksi > 0) return gagal(reply, 409, "Ruang sudah punya peserta.");

   try {
      await prisma.ruang_jadwal_seleksi.delete({ where: { id: ruang.id } });
   } catch (error) {
      // Peserta ditempatkan bersamaan dengan penghapusan: FK RESTRICT menolak.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003")
         return gagal(reply, 409, "Ruang sudah punya peserta.");
      throw error;
   }

   await lupakanCache();
   return reply.send({ success: true, message: "Ruang berhasil dihapus." });
};

/** Simpan urutan pengisian ruang; `urutan` harus memuat tepat semua ruang jadwal. */
export const urutRuangService: Handler = async (prisma, request, reply) => {
   const { id_jadwal_seleksi_pendaftaran: id } = ambilParams(request);
   const { urutan } = request.body as { urutan: string[] };

   const ada = await prisma.ruang_jadwal_seleksi.findMany({ where: { id_jadwal_seleksi_pendaftaran: id }, select: { id: true } });
   const idAda = new Set(ada.map((row) => row.id));
   if (urutan.length !== idAda.size || urutan.some((idRuang) => !idAda.has(idRuang))) {
      return gagal(reply, 409, "Daftar ruang sudah berubah, muat ulang.");
   }

   await prisma.$transaction(
      urutan.map((idRuang, index) =>
         prisma.ruang_jadwal_seleksi.update({
            where: { id: idRuang },
            data: { urutan: index + 1, update_at: new Date() },
            select: { id: true },
         }),
      ),
   );

   await lupakanCache();
   return reply.send({ success: true, message: "Urutan ruang berhasil disimpan." });
};

class JadwalTidakAda extends Error {}

/**
 * Tempatkan peserta layak yang belum punya ruang ke ruang jadwal menurut urutan dan sisa kapasitas.
 * Baris jadwal dikunci agar dua klik bersamaan tidak menggandakan penempatan atau melewati kapasitas.
 * Penempatan peserta yang tidak lagi layak dihapus dulu supaya kapasitasnya kembali terhitung.
 */
export const bagiPesertaService: Handler = async (prisma, request, reply) => {
   const { id_jadwal_seleksi_pendaftaran: id } = ambilParams(request);

   let hasil: { ditempatkan: number; belum_dapat_ruang: number };
   try {
      hasil = await prisma.$transaction(
         async (tx) => {
            // Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE).
            const [kunci] = await tx.$queryRaw<
               { id: string }[]
            >`SELECT id FROM jadwal_seleksi_pendaftaran WHERE id = ${id}::uuid FOR UPDATE`;
            const jadwal = kunci ? await getJadwalRepository(tx, id) : null;
            if (!jadwal) throw new JadwalTidakAda();

            const layak = await getIdPesertaLayakRepository(tx, jadwal);
            await tx.peserta_ruang_seleksi.deleteMany({ where: { id_jadwal_seleksi_pendaftaran: id, id_pendaftar: { notIn: layak } } });

            const [ruang, belum] = await Promise.all([
               tx.ruang_jadwal_seleksi.findMany({
                  where: { id_jadwal_seleksi_pendaftaran: id },
                  select: { id: true, ruang_kuliah: { select: { kapasitas: true } }, _count: { select: { peserta_ruang_seleksi: true } } },
                  orderBy: { urutan: "asc" },
               }),
               tx.pendaftar.findMany({
                  where: { id: { in: layak }, peserta_ruang_seleksi: { none: { id_jadwal_seleksi_pendaftaran: id } } },
                  select: { id: true, kode_pendaftar: true },
               }),
            ]);

            const bagi = bagiPeserta(
               belum.map((row) => ({ id: row.id, kode: row.kode_pendaftar })),
               ruang.map((row) => ({ id: row.id, sisa: Number(row.ruang_kuliah.kapasitas) - row._count.peserta_ruang_seleksi })),
            );
            if (bagi.penempatan.length > 0) {
               await tx.peserta_ruang_seleksi.createMany({
                  data: bagi.penempatan.map((row) => ({
                     ...row,
                     id_jadwal_seleksi_pendaftaran: id,
                     user_modified: request.user?.preferred_username,
                  })),
               });
            }
            return { ditempatkan: bagi.penempatan.length, belum_dapat_ruang: bagi.belum_dapat_ruang.length };
         },
         { timeout: 30_000 },
      );
   } catch (error) {
      if (error instanceof JadwalTidakAda) return jadwalTidakAda(reply);
      throw error;
   }

   await lupakanCache();
   return reply.send({
      success: true,
      message: `${hasil.ditempatkan} peserta ditempatkan, ${hasil.belum_dapat_ruang} belum dapat ruang.`,
      data: hasil,
   });
};

/** Peserta satu ruang, urut nomor ujian. `layak = false` untuk penempatan yang tidak lagi memenuhi syarat. */
export const getPesertaRuangService: Handler = async (prisma, request, reply) => {
   const p = ambilParams(request);
   const ruang = await prisma.ruang_jadwal_seleksi.findFirst({
      where: { id: p.id_ruang_jadwal_seleksi, id_jadwal_seleksi_pendaftaran: p.id_jadwal_seleksi_pendaftaran },
      select: {
         id: true,
         jadwal_seleksi_pendaftaran: { select: { id_periode_pendaftaran: true, id_jenis_program_periode_pendaftaran: true } },
      },
   });
   if (!ruang) return gagal(reply, 404, "Ruang tidak ditemukan pada jadwal ini.");

   const [rows, layak] = await Promise.all([
      prisma.peserta_ruang_seleksi.findMany({
         where: { id_ruang_jadwal_seleksi: ruang.id },
         select: { pendaftar: { select: { id: true, kode_pendaftar: true, nama_mahasiswa: true } } },
         orderBy: { pendaftar: { kode_pendaftar: "asc" } },
      }),
      getIdPesertaLayakRepository(prisma, ruang.jadwal_seleksi_pendaftaran),
   ]);
   const setLayak = new Set(layak);

   return reply.send({
      success: true,
      data: rows.map(({ pendaftar }) => ({
         id_pendaftar: pendaftar.id,
         kode_pendaftar: pendaftar.kode_pendaftar,
         nama_mahasiswa: pendaftar.nama_mahasiswa,
         layak: setLayak.has(pendaftar.id),
      })),
   });
};

/**
 * Pindah peserta ke ruang lain di jadwal yang sama (atau tempatkan peserta layak yang belum punya ruang).
 * Boleh melebihi kapasitas atas keputusan panitia; respons memberi tahu bila melebihi.
 */
export const pindahPesertaService: Handler = async (prisma, request, reply) => {
   const p = ambilParams(request);
   const { id_ruang_jadwal_seleksi } = request.body as { id_ruang_jadwal_seleksi: string };

   // Kunci jadwal yang sama dengan "bagi peserta" agar penempatan bersamaan tidak bentrok di unique (jadwal, pendaftar).
   const hasil = await prisma.$transaction(async (tx) => {
      // Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE).
      await tx.$queryRaw`SELECT id FROM jadwal_seleksi_pendaftaran WHERE id = ${p.id_jadwal_seleksi_pendaftaran}::uuid FOR UPDATE`;
      const [tujuan, sekarang] = await Promise.all([
         tx.ruang_jadwal_seleksi.findFirst({
            where: { id: id_ruang_jadwal_seleksi, id_jadwal_seleksi_pendaftaran: p.id_jadwal_seleksi_pendaftaran },
            select: {
               id: true,
               ruang_kuliah: { select: { kapasitas: true } },
               _count: { select: { peserta_ruang_seleksi: true } },
               jadwal_seleksi_pendaftaran: { select: { id_periode_pendaftaran: true, id_jenis_program_periode_pendaftaran: true } },
            },
         }),
         tx.peserta_ruang_seleksi.findUnique({
            where: {
               id_jadwal_seleksi_pendaftaran_id_pendaftar: {
                  id_jadwal_seleksi_pendaftaran: p.id_jadwal_seleksi_pendaftaran,
                  id_pendaftar: p.id_pendaftar,
               },
            },
            select: { id: true, id_ruang_jadwal_seleksi: true },
         }),
      ]);
      if (!tujuan) return { status: 404, message: "Ruang tujuan tidak ditemukan pada jadwal ini." } as const;
      if (!sekarang && !(await getIdPesertaLayakRepository(tx, tujuan.jadwal_seleksi_pendaftaran)).includes(p.id_pendaftar)) {
         return { status: 404, message: "Peserta tidak memenuhi syarat untuk jadwal ini." } as const;
      }

      const terisiSetelah = tujuan._count.peserta_ruang_seleksi + (sekarang?.id_ruang_jadwal_seleksi === tujuan.id ? 0 : 1);
      await tx.peserta_ruang_seleksi.upsert({
         where: {
            id_jadwal_seleksi_pendaftaran_id_pendaftar: {
               id_jadwal_seleksi_pendaftaran: p.id_jadwal_seleksi_pendaftaran,
               id_pendaftar: p.id_pendaftar,
            },
         },
         update: { id_ruang_jadwal_seleksi: tujuan.id, user_modified: request.user?.preferred_username },
         create: {
            id_ruang_jadwal_seleksi: tujuan.id,
            id_jadwal_seleksi_pendaftaran: p.id_jadwal_seleksi_pendaftaran,
            id_pendaftar: p.id_pendaftar,
            user_modified: request.user?.preferred_username,
         },
         select: { id: true },
      });
      return { status: 200, melebihi_kapasitas: terisiSetelah > Number(tujuan.ruang_kuliah.kapasitas) } as const;
   });
   if (hasil.status !== 200) return gagal(reply, hasil.status, hasil.message);

   await lupakanCache();
   return reply.send({
      success: true,
      message: hasil.melebihi_kapasitas ? "Peserta dipindahkan. Ruang tujuan melebihi kapasitas." : "Peserta dipindahkan.",
      data: { melebihi_kapasitas: hasil.melebihi_kapasitas },
   });
};

/** Keluarkan peserta dari ruang jadwal. */
export const keluarkanPesertaService: Handler = async (prisma, request, reply) => {
   const p = ambilParams(request);
   const { count } = await prisma.peserta_ruang_seleksi.deleteMany({
      where: { id_jadwal_seleksi_pendaftaran: p.id_jadwal_seleksi_pendaftaran, id_pendaftar: p.id_pendaftar },
   });
   if (count === 0) return gagal(reply, 404, "Peserta tidak ditempatkan pada jadwal ini.");

   await lupakanCache();
   return reply.send({ success: true, message: "Peserta dikeluarkan dari ruang." });
};

const FOTO_PARALEL = 8;

/** Daftar hadir PDF satu ruang: hanya peserta yang masih layak, urut nomor ujian, dengan foto kecil. */
export const daftarHadirService: Handler = async (prisma, request, reply) => {
   const p = ambilParams(request);
   const [jadwal, ruang] = await Promise.all([
      getJadwalRepository(prisma, p.id_jadwal_seleksi_pendaftaran),
      prisma.ruang_jadwal_seleksi.findFirst({
         where: { id: p.id_ruang_jadwal_seleksi, id_jadwal_seleksi_pendaftaran: p.id_jadwal_seleksi_pendaftaran },
         select: { id: true, ruang_kuliah: { select: { kode: true, nama: true } } },
      }),
   ]);
   if (!jadwal || !ruang) return gagal(reply, 404, "Ruang tidak ditemukan pada jadwal ini.");

   const [rows, layak] = await Promise.all([
      prisma.peserta_ruang_seleksi.findMany({
         where: { id_ruang_jadwal_seleksi: ruang.id },
         select: { pendaftar: { select: { id: true, kode_pendaftar: true, nama_mahasiswa: true, foto_link_view: true } } },
         orderBy: { pendaftar: { kode_pendaftar: "asc" } },
      }),
      getIdPesertaLayakRepository(prisma, jadwal),
   ]);
   const setLayak = new Set(layak);
   const hadir = rows.filter(({ pendaftar }) => setLayak.has(pendaftar.id)).map(({ pendaftar }) => pendaftar);
   // Foto diambil dari Drive per kelompok kecil agar satu ruang besar tidak membanjiri API Drive.
   const peserta = [];
   for (let i = 0; i < hadir.length; i += FOTO_PARALEL) {
      peserta.push(
         ...(await Promise.all(
            hadir.slice(i, i + FOTO_PARALEL).map(async (pendaftar) => {
               const foto = await ambilFotoDrive(pendaftar.foto_link_view);
               return {
                  kode_pendaftar: pendaftar.kode_pendaftar,
                  nama: pendaftar.nama_mahasiswa,
                  foto: foto ? `data:${foto.mime};base64,${foto.buffer.toString("base64")}` : null,
               };
            }),
         )),
      );
   }

   const pdf = await buatPdf(
      dokumenDaftarHadir({
         periode: `${jadwal.periode_pendaftaran.jalur_pendaftaran.nama} — ${jadwal.periode_pendaftaran.periode.nama}`,
         jenis_program: jadwal.jenis_program_periode_pendaftaran.jenis_program.nama,
         tahapan: jadwal.seleksi_pendaftaran.jenis_seleksi.nama,
         tanggal: tanggalPanjang(jadwal.tanggal_mulai, jadwal.tanggal_selesai),
         jam: jamRentang(jadwal.jam_mulai, jadwal.jam_selesai),
         ruang: namaRuang(ruang.ruang_kuliah),
         peserta,
      }),
   );

   return reply
      .header("Content-Type", "application/pdf")
      .header("Content-Disposition", `inline; filename="daftar-hadir-${ruang.ruang_kuliah.kode.replace(/[^\w.-]/g, "_")}.pdf"`)
      .header("Cache-Control", "private, no-store")
      .send(pdf);
};
