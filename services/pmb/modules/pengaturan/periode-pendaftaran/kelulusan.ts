import type { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { forgetByPattern } from "../../../helpers/redis/cache";
import { antrekanEmail, type NotifikasiPendaftar } from "../../notifikasi/outbox";
import {
   keputusanKePilihan,
   keputusanProdiTidakDibuka,
   pendaftarNilaiBerubah,
   POLA_CACHE_KELULUSAN,
   pesertaTanpaPenetapan,
   prodiTanpaKuota,
   totalBobot,
   usulanKelulusan,
   type PendaftarUsulan,
   type TahapanBernilai,
} from "../../kelulusan/aturan";
import { eksporKelulusan } from "../../kelulusan/excel";
import { alasanTolakSeleksi } from "../../klaim-nasional/aturan";
import { getPenetapanRepository } from "../../kelulusan/repository";
import { rekomendasiTersimpan } from "../../kelulusan/rekomendasi-prodi/aturan";
import { getJenisProgramKlaimRepository } from "./repository";
import { getIdPesertaLayakRepository } from "../jadwal-seleksi/ruang";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;
type Db = PrismaClient | Prisma.TransactionClient;
type Params = { id_jenis_program_periode_pendaftaran: string };
type BodyTetapkan = { keputusan: { id_pendaftar: string; id_program_studi: string | null; cadangan: boolean }[] };

const waktuJakarta = (tanggal: Date | string) => {
   const iso = DateHelper.toISODate(tanggal);
   if (!iso) throw new Error("Tanggal notifikasi PMB tidak valid.");
   return new Date(`${iso}T00:00:00+07:00`);
};

const uuid = { type: "string", format: "uuid" } as const;
const paramsJenisProgram = {
   type: "object",
   required: ["id_jenis_program_periode_pendaftaran"],
   properties: { id_jenis_program_periode_pendaftaran: uuid },
};

/** Schema route kelulusan per jenis program periode. */
export const schemaKelulusan = {
   jenisProgram: { params: paramsJenisProgram },
   tetapkan: {
      params: paramsJenisProgram,
      body: {
         type: "object",
         required: ["keputusan"],
         additionalProperties: false,
         properties: {
            keputusan: {
               type: "array",
               items: {
                  type: "object",
                  required: ["id_pendaftar", "id_program_studi", "cadangan"],
                  additionalProperties: false,
                  properties: { id_pendaftar: uuid, id_program_studi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] }, cadangan: { type: "boolean" } },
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
const BELUM_DIISI = "Nilai belum diisi";

/**
 * Tahapan yang dijadwalkan untuk jenis program. Tahapan `kelulusan = nilai` memberi nilai berbobot; tahapan lain yang
 * wajib diikuti hanya memeriksa kehadiran (bobot 0, nilai dianggap 0 saat hadir).
 */
export const getTahapanRepository = async (prisma: Db, jpp: { id: string; id_periode_pendaftaran: string }) => {
   const rows = await prisma.jadwal_seleksi_pendaftaran.findMany({
      where: { id_periode_pendaftaran: jpp.id_periode_pendaftaran, id_jenis_program_periode_pendaftaran: jpp.id },
      select: selectTahapan,
      orderBy: { seleksi_pendaftaran: { urutan: "asc" } },
   });
   return tahapanDariJadwal(rows);
};

/** Select jadwal untuk tahapan; dipakai juga rekap nilai seleksi yang memuat banyak jenis program sekaligus. */
export const selectTahapan = {
   id: true,
   id_jenis_program_periode_pendaftaran: true,
   seleksi_pendaftaran: { select: { urutan: true, persentase: true, jenis_seleksi: { select: { nama: true, kelulusan: true, wajib_mengikuti: true } } } },
} satisfies Prisma.jadwal_seleksi_pendaftaranSelect;

/** Jadwal (urut `urutan`) → tahapan bernilai atau wajib diikuti. */
export const tahapanDariJadwal = (rows: Prisma.jadwal_seleksi_pendaftaranGetPayload<{ select: typeof selectTahapan }>[]) =>
   rows
      .filter((r) => r.seleksi_pendaftaran.jenis_seleksi.kelulusan === "nilai" || r.seleksi_pendaftaran.jenis_seleksi.wajib_mengikuti === "IYA")
      .map((r) => ({
         id_jadwal: r.id,
         nama: r.seleksi_pendaftaran.jenis_seleksi.nama,
         bernilai: r.seleksi_pendaftaran.jenis_seleksi.kelulusan === "nilai",
         persentase: r.seleksi_pendaftaran.jenis_seleksi.kelulusan === "nilai" ? Number(r.seleksi_pendaftaran.persentase) : 0,
         wajib: r.seleksi_pendaftaran.jenis_seleksi.wajib_mengikuti === "IYA",
      }));

const getProdiRepository = async (prisma: Db, id_jpp: string) => {
   const rows = await prisma.program_studi_pendaftaran.findMany({
      where: { id_jenis_program_periode_pendaftaran: id_jpp },
      select: { id_program_studi: true, kuota: true, program_studi: { select: { nama: true } } },
      orderBy: { program_studi: { nama: "asc" } },
   });
   return rows.map((r) => ({ id_program_studi: r.id_program_studi, nama: r.program_studi.nama, kuota: r.kuota === null ? null : Number(r.kuota) }));
};

/** Semua data untuk usulan: tahapan, prodi+kuota, peserta layak dengan pilihan dan nilai, hasil tersimpan. */
export const muatData = async (prisma: Db, jpp: { id: string; id_periode_pendaftaran: string }) => {
   const [tahapan, prodi, layak] = await Promise.all([
      getTahapanRepository(prisma, jpp),
      getProdiRepository(prisma, jpp.id),
      getIdPesertaLayakRepository(prisma, { id_periode_pendaftaran: jpp.id_periode_pendaftaran, id_jenis_program_periode_pendaftaran: jpp.id }),
   ]);
   const idJadwal = tahapan.map((t) => t.id_jadwal);
   const pendaftar = layak.length
      ? await prisma.pendaftar.findMany({
           where: { id: { in: layak } },
           select: {
              id: true,
              kode_pendaftar: true,
              nama_mahasiswa: true,
              pilihan_prodi_pendaftar: {
                 select: { id: true, pilihan_ke: true, id_program_studi: true, status_lulus: true, cadangan: true, rekomendasi: true, program_studi: { select: { nama: true } } },
                 orderBy: { pilihan_ke: "asc" },
              },
              nilai_seleksi_pendaftar: { where: { id_jadwal_seleksi_pendaftaran: { in: idJadwal } }, select: { id_jadwal_seleksi_pendaftaran: true, hadir: true, nilai: true, create_at: true, update_at: true } },
           },
           orderBy: { kode_pendaftar: "asc" },
        })
      : [];

   const tahapanBernilai: TahapanBernilai[] = tahapan.map(({ id_jadwal, nama, persentase, wajib }) => ({ id_jadwal, nama, persentase, wajib }));
   const bernilai = new Set(tahapan.filter((t) => t.bernilai).map((t) => t.id_jadwal));

   const usulanInput: PendaftarUsulan[] = pendaftar.map((p) => {
      const baris = new Map(p.nilai_seleksi_pendaftar.map((n) => [n.id_jadwal_seleksi_pendaftaran, n]));
      return {
         id: p.id,
         kode: p.kode_pendaftar ?? "",
         pilihan: p.pilihan_prodi_pendaftar.map((x) => ({ pilihan_ke: Number(x.pilihan_ke), id_program_studi: x.id_program_studi })),
         // Tahapan kehadiran saja: tanpa baris = hadir; hadir = nilai 0 (bobotnya 0).
         nilai: tahapan.map((t) => {
            const n = baris.get(t.id_jadwal);
            if (!bernilai.has(t.id_jadwal)) return { id_jadwal: t.id_jadwal, hadir: n ? n.hadir === "IYA" : true, nilai: 0 };
            return { id_jadwal: t.id_jadwal, hadir: n ? n.hadir === "IYA" : true, nilai: n?.nilai == null ? null : Number(n.nilai) };
         }),
      };
   });

   const kuota = new Map(prodi.filter((p) => p.kuota !== null).map((p) => [p.id_program_studi, p.kuota as number]));
   // Tanpa tahapan bernilai sama sekali, usulan diputuskan manual.
   const usulan = usulanKelulusan(usulanInput, bernilai.size > 0 ? tahapanBernilai : [], kuota);
   const bobot_total = totalBobot(tahapan.filter((t) => t.bernilai).map((t) => t.persentase));
   return { prodi, pendaftar, usulan, bobot_total };
};

const muatJenisProgram = async (prisma: Db, request: FastifyRequest, reply: FastifyReply) => {
   const { id_jenis_program_periode_pendaftaran: id } = request.params as Params;
   const jpp = await getPenetapanRepository(prisma, id);
   if (!jpp) return gagal(reply, 404, "Jenis program periode tidak ditemukan."), null;
   return jpp;
};

const tolakKuotaKosong = (reply: FastifyReply, prodi: { id_program_studi: string; nama: string; kuota: number | null }[]) => {
   const kosong = prodiTanpaKuota(prodi);
   return kosong.length > 0 ? (gagal(reply, 409, `Kuota belum diisi: ${kosong.join(", ")}.`, { prodi_tanpa_kuota: kosong }), true) : false;
};

/** Usulan kelulusan dari nilai terkini beserta hasil penetapan yang tersimpan. */
export const getKelulusanService: Handler = async (prisma, request, reply) => {
   const jpp = await muatJenisProgram(prisma, request, reply);
   if (!jpp) return reply;

   const { prodi, pendaftar, usulan, bobot_total } = await muatData(prisma, jpp);
   if (tolakKuotaKosong(reply, prodi)) return reply;

   const byId = new Map(pendaftar.map((p) => [p.id, p]));
   const diterimaTersimpan = new Map<string, number>();
   for (const p of pendaftar) {
      const terima = p.pilihan_prodi_pendaftar.find((x) => x.status_lulus === "DITERIMA");
      if (terima) diterimaTersimpan.set(terima.id_program_studi, (diterimaTersimpan.get(terima.id_program_studi) ?? 0) + 1);
   }

   return reply.send({
      success: true,
      data: {
         jenis_program: jpp.jenis_program.nama,
         ditetapkan: jpp.kelulusan_ditetapkan_pada ? { pada: jpp.kelulusan_ditetapkan_pada, oleh: jpp.kelulusan_ditetapkan_oleh } : null,
         terkunci: jpp.terkunci,
         tanggal_pengumuman: jpp.tanggal_pengumuman,
         bobot_total,
         // Peserta layak yang belum tercakup penetapan terakhir (mis. terverifikasi sesudahnya): perlu tetapkan ulang.
         belum_termasuk_penetapan: pesertaTanpaPenetapan(
            pendaftar.map((p) => ({ id: p.id, pilihan: p.pilihan_prodi_pendaftar })),
            Boolean(jpp.kelulusan_ditetapkan_pada),
         ).length,
         // Nilai dibuat/diubah sesudah penetapan terakhir: hasil tersimpan belum memakai nilai itu.
         nilai_berubah_sesudah_penetapan: pendaftarNilaiBerubah(
            pendaftar.map((p) => ({ id: p.id, nilai: p.nilai_seleksi_pendaftar })),
            jpp.kelulusan_ditetapkan_pada,
         ),
         prodi: prodi.map((p) => ({ ...p, diterima: diterimaTersimpan.get(p.id_program_studi) ?? 0 })),
         usulan: usulan.map((u) => {
            const p = byId.get(u.id_pendaftar);
            const pilihan = p?.pilihan_prodi_pendaftar ?? [];
            return {
               ...u,
               kode: p?.kode_pendaftar ?? "",
               nama: p?.nama_mahasiswa ?? "",
               pilihan: pilihan.map((x) => ({ pilihan_ke: Number(x.pilihan_ke), id_program_studi: x.id_program_studi, nama: x.program_studi.nama })),
               keputusan_tersimpan: jpp.kelulusan_ditetapkan_pada ? (pilihan.find((x) => x.status_lulus === "DITERIMA")?.id_program_studi ?? null) : null,
               cadangan: pilihan.some((x) => x.cadangan === "IYA"),
               rekomendasi: rekomendasiTersimpan(
                  pilihan.map((x) => ({ id: x.id, pilihan_ke: Number(x.pilihan_ke), id_program_studi: x.id_program_studi, nama: x.program_studi.nama, rekomendasi: x.rekomendasi })),
               ),
            };
         }),
      },
   });
};

/** Tetapkan keputusan: semua pilihan pendaftar jenis program ditulis ulang dalam satu transaksi berkunci. */
export const tetapkanKelulusanService: Handler = async (prisma, request, reply) => {
   const { id_jenis_program_periode_pendaftaran: id } = request.params as Params;
   const keputusan = (request.body as BodyTetapkan).keputusan.map((k) => ({ ...k, id_program_studi: k.id_program_studi || null }));
   const user = request.user?.preferred_username;

   const hasil = await prisma.$transaction(
      async (tx) => {
         // Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE).
         await tx.$queryRaw`SELECT id FROM jenis_program_periode_pendaftaran WHERE id = ${id}::uuid FOR UPDATE`;
         const jpp = await getPenetapanRepository(tx, id);
         if (!jpp) return { status: 404, message: "Jenis program periode tidak ditemukan." } as const;
         const klaim = await getJenisProgramKlaimRepository(tx, id);
         const tolak = klaim ? alasanTolakSeleksi(klaim.periode_pendaftaran) : null;
         if (tolak) return { status: 409, message: tolak } as const;
         if (!jpp.tanggal_pengumuman) return { status: 409, message: "Isi tanggal pengumuman periode sebelum menetapkan." } as const;
         if (jpp.terkunci) return { status: 409, message: "Kelulusan terkunci karena sudah diumumkan." } as const;

         const { prodi, pendaftar, usulan } = await muatData(tx, jpp);
         const kosong = prodiTanpaKuota(prodi);
         if (kosong.length > 0) return { status: 409, message: `Kuota belum diisi: ${kosong.join(", ")}.` } as const;
         if (usulan.some((u) => u.alasan?.startsWith(BELUM_DIISI))) return { status: 409, message: "Masih ada nilai yang belum diisi." } as const;

         const byId = new Map(pendaftar.map((p) => [p.id, p]));
         const errors: Record<string, string> = {};
         for (const k of keputusan) {
            const p = byId.get(k.id_pendaftar);
            if (!p) errors[k.id_pendaftar] = "Bukan peserta yang memenuhi syarat.";
            else if (k.id_program_studi !== null && !p.pilihan_prodi_pendaftar.some((x) => x.id_program_studi === k.id_program_studi)) {
               errors[k.id_pendaftar] = "Prodi bukan pilihan pendaftar.";
            }
         }
         const dibuka = prodi.map((x) => x.id_program_studi);
         for (const idPendaftar of keputusanProdiTidakDibuka(keputusan, dibuka)) {
            errors[idPendaftar] ??= "Prodi tidak dibuka pada jenis program ini.";
         }
         if (Object.keys(errors).length > 0) return { status: 422, message: "Validasi gagal", errors } as const;

         const nilaiById = new Map(usulan.map((u) => [u.id_pendaftar, u.nilai_akhir]));
         const keputusanById = new Map(keputusan.map((k) => [k.id_pendaftar, k]));

         // Semua pendaftar jenis program (termasuk yang tidak memenuhi syarat) mulai dari "tidak diterima".
         await tx.pilihan_prodi_pendaftar.updateMany({
            where: { pendaftar: { id_jenis_program_periode_pendaftaran: id } },
            data: { status_lulus: "DITOLAK", nilai: null, cadangan: "TIDAK", user_modified: user, update_at: new Date() },
         });

         const diterima: string[] = [];
         const cadangan: string[] = [];
         const nilaiBaris: Prisma.Sql[] = [];
         for (const p of pendaftar) {
            const k = keputusanById.get(p.id);
            const status = keputusanKePilihan(p.pilihan_prodi_pendaftar, k?.id_program_studi ?? null);
            diterima.push(...status.filter((s) => s.status_lulus === "DITERIMA").map((s) => s.id));
            if (k?.cadangan) cadangan.push(p.id);
            const nilai = nilaiById.get(p.id);
            if (nilai !== null && nilai !== undefined) nilaiBaris.push(Prisma.sql`(${p.id}::uuid, ${nilai}::numeric)`);
         }
         // Raw SQL: updateMany memberi nilai yang sama ke semua baris, sedangkan di sini tiap pendaftar punya nilai sendiri.
         // Satu UPDATE untuk semua nilai akhir, bukan satu query per pendaftar.
         if (nilaiBaris.length) {
            await tx.$executeRaw`UPDATE pilihan_prodi_pendaftar p SET nilai = v.nilai FROM (VALUES ${Prisma.join(nilaiBaris)}) AS v(id, nilai) WHERE p.id_pendaftar = v.id`;
         }
         if (diterima.length) await tx.pilihan_prodi_pendaftar.updateMany({ where: { id: { in: diterima } }, data: { status_lulus: "DITERIMA" } });
         if (cadangan.length) await tx.pilihan_prodi_pendaftar.updateMany({ where: { id_pendaftar: { in: cadangan } }, data: { cadangan: "IYA" } });

         await tx.jenis_program_periode_pendaftaran.update({
            where: { id },
            data: { kelulusan_ditetapkan_pada: new Date(), kelulusan_ditetapkan_oleh: user },
         });

         const notifikasiHasil: NotifikasiPendaftar[] = pendaftar.map((p) => ({
            jenis: "hasil_seleksi_diumumkan",
            id_pendaftar: p.id,
            id_jenis_program_periode_pendaftaran: id,
            event_key: `hasil-seleksi:${id}:${p.id}`,
         }));
         await antrekanEmail(tx, notifikasiHasil, waktuJakarta(jpp.tanggal_pengumuman!));

         const periode = await tx.periode_pendaftaran.findUnique({
            where: { id: jpp.id_periode_pendaftaran },
            select: { tanggal_awal_daftar_ulang: true },
         });
         const diterimaIds = new Set(keputusan.filter((k) => k.id_program_studi !== null).map((k) => k.id_pendaftar));
         const notifikasiDaftarUlang: NotifikasiPendaftar[] = pendaftar
            .filter((p) => diterimaIds.has(p.id))
            .map((p) => ({
               jenis: "daftar_ulang_dibuka",
               id_pendaftar: p.id,
               id_jenis_program_periode_pendaftaran: id,
               event_key: `daftar-ulang-dibuka:${id}:${p.id}`,
            }));
         if (periode) {
            await antrekanEmail(tx, notifikasiDaftarUlang, waktuJakarta(periode.tanggal_awal_daftar_ulang));
         }

         const jumlahPendaftar = await tx.pendaftar.count({ where: { id_jenis_program_periode_pendaftaran: id } });
         return { status: 200, message: `Kelulusan ditetapkan: ${diterima.length} diterima, ${jumlahPendaftar - diterima.length} tidak diterima.` } as const;
      },
      { timeout: 60_000 },
   );

   if (hasil.status !== 200) return gagal(reply, hasil.status, hasil.message, "errors" in hasil ? { errors: hasil.errors } : {});
   await lupakanCache();
   return reply.send({ success: true, message: hasil.message });
};

/** Ekspor hasil kelulusan tersimpan (.xlsx), urut prodi lalu peringkat. */
export const eksporKelulusanService: Handler = async (prisma, request, reply) => {
   const jpp = await muatJenisProgram(prisma, request, reply);
   if (!jpp) return reply;
   if (!jpp.kelulusan_ditetapkan_pada) return gagal(reply, 409, "Kelulusan belum ditetapkan.");

   const { pendaftar, usulan } = await muatData(prisma, jpp);
   const byId = new Map(pendaftar.map((p) => [p.id, p]));
   const baris = usulan
      .map((u) => {
         const p = byId.get(u.id_pendaftar);
         const terima = p?.pilihan_prodi_pendaftar.find((x) => x.status_lulus === "DITERIMA");
         return {
            prodi: terima?.program_studi.nama ?? "-",
            peringkat: u.peringkat,
            kode: p?.kode_pendaftar ?? "",
            nama: p?.nama_mahasiswa ?? "",
            nilai_akhir: u.nilai_akhir,
            keputusan: terima ? "Diterima" : "Tidak diterima",
            cadangan: p?.pilihan_prodi_pendaftar.some((x) => x.cadangan === "IYA") ?? false,
         };
      })
      .sort((a, b) => a.prodi.localeCompare(b.prodi) || (a.peringkat ?? Infinity) - (b.peringkat ?? Infinity));

   const buffer = await eksporKelulusan(`Kelulusan ${jpp.jenis_program.nama}`, baris);
   return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", 'attachment; filename="kelulusan.xlsx"')
      .header("Cache-Control", "private, no-store")
      .send(buffer);
};
