import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import type { StatusKrs } from "../../../../../types/status_krs";
import { DateHelper, formatJam } from "../../../../common/date";
import { sanitizeString } from "../../../../common/helper";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember, segarkanCacheKrsMahasiswa } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { alasanTidakBisaDisetujui } from "./aturan";
import {
   getAllRepository,
   getDetailRepository,
   getOptionsRepository,
   getPeriodeAktifRepository,
   getRingkasanRepository,
   kembalikanKrsRepository,
   setujuiKrsRepository,
} from "./repository";

type BarisKrs = Awaited<ReturnType<typeof getRingkasanRepository>>[number];

const susunRingkasan = (krs: BarisKrs, id_periode_aktif: number) => {
   const { riwayat_pendidikan, status_semester, krs_detail } = krs;
   const total_sks = krs_detail.reduce((total, item) => total + Number(item.kelas_kuliah.matakuliah.sks), 0);
   const batas_sks = Number(status_semester.sks_semester);

   return {
      id: krs.id,
      nim: riwayat_pendidikan.nim,
      nama_mahasiswa: riwayat_pendidikan.mahasiswa?.nama_mahasiswa ?? null,
      jenjang_prodi: riwayat_pendidikan.program_studi.tingkat_pend.jenjang,
      nama_prodi: riwayat_pendidikan.program_studi.nama,
      angkatan: String(riwayat_pendidikan.id_periode_masuk).slice(0, 4),
      semester: status_semester.semester === null ? null : Number(status_semester.semester),
      status_mahasiswa: status_semester.status_mahasiswa.nama,
      status: krs.status,
      catatan: krs.catatan,
      update_at: krs.update_at,
      jumlah_kelas: krs_detail.length,
      total_sks,
      batas_sks,
      alasan: alasanTidakBisaDisetujui({
         status: krs.status,
         periode_aktif: Number(krs.id_periode) === id_periode_aktif,
         id_status_mahasiswa: status_semester.id_status_mahasiswa,
         jumlah_kelas: krs_detail.length,
         total_sks,
         batas_sks,
      }),
   };
};

const getIdPeriodeAktif = async (prisma: PrismaClient) => Number((await getPeriodeAktifRepository(prisma))?.id_periode ?? 0);

const segarkanCache = async (nim: string[]) => {
   await Promise.all([
      ...nim.map(segarkanCacheKrsMahasiswa),
      forgetByPattern("GET:/portal/mahasiswa*"),
      forgetByPattern("GET:/perkuliahan/kelas/kelas-kuliah*"),
   ]);
};

// Tanpa cache: KRS diajukan dari service mahasiswa dan daftar ini menentukan tindakan operator.
export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & { id_prodi?: string; angkatan?: string; status?: StatusKrs | "" };
   const id_periode = await getIdPeriodeAktif(prisma);

   if (!id_periode) {
      return reply.send({ success: true, data: [], total: 0 });
   }

   const take = Number(query.limit) || 25;
   const { data, total } = await getAllRepository(prisma, {
      take,
      skip: take * (Number(query.page) || 0),
      id_periode,
      search: sanitizeString(query.search) ?? undefined,
      id_prodi: query.id_prodi || undefined,
      angkatan: Number(query.angkatan) || undefined,
      status: query.status || undefined,
      cakupan: request.cakupanProdi,
   });

   return reply.send({
      success: true,
      data: data.map((item) => susunRingkasan(item, id_periode)),
      total,
   });
};

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const { program_studi, periode } = await getOptionsRepository(prisma, request.cakupanProdi);

         return { program_studi, angkatan: [...new Set(periode.map((item) => String(item.id_periode).slice(0, 4)))] };
      },
   });

   return reply.send({ success: true, data });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_krs: string };
   const [krs, id_periode] = await Promise.all([getDetailRepository(prisma, params.id_krs), getIdPeriodeAktif(prisma)]);

   if (!krs) {
      return reply.status(404).send({ success: false, message: "KRS tidak ditemukan." });
   }

   return reply.send({
      success: true,
      data: {
         ...susunRingkasan(krs, id_periode),
         nama_periode: krs.periode.nama,
         periode_aktif: Number(krs.id_periode) === id_periode,
         sudah_bernilai: krs._count.krs_detail > 0,
         kelas: krs.krs_detail.map(({ id, kelas_kuliah }) => {
            const jadwal = kelas_kuliah.kelas_kuliah_jadwal[0];

            return {
               id,
               nama_kelas: kelas_kuliah.nama,
               kode: kelas_kuliah.matakuliah.kode,
               nama_matakuliah: kelas_kuliah.matakuliah.nama,
               sks: Number(kelas_kuliah.matakuliah.sks),
               semester: Number(kelas_kuliah.matakuliah_kurikulum.semester),
               jadwal: jadwal
                  ? {
                       tanggal: DateHelper.toISODate(jadwal.tanggal),
                       jam_mulai: formatJam(jadwal.jam_mulai?.waktu),
                       jam_selesai: formatJam(jadwal.jam_selesai?.waktu),
                       ruang: jadwal.ruang_kuliah?.nama ?? jadwal.ruang_kuliah?.kode ?? null,
                    }
                  : null,
            };
         }),
      },
   });
};

export const setujuiKrsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as { id_krs: string[] };
   const [daftar, id_periode] = await Promise.all([
      getRingkasanRepository(prisma, [...new Set(body.id_krs)]),
      getIdPeriodeAktif(prisma),
   ]);

   const krs = daftar.map((item) => susunRingkasan(item, id_periode));
   const layak = krs.filter((item) => item.alasan === null).map((item) => item.id);
   const disetujui = new Set(layak.length > 0 ? await setujuiKrsRepository(prisma, layak, request.user?.preferred_username) : []);

   const berhasil = krs.filter((item) => disetujui.has(item.id));
   const dilewati = krs
      .filter((item) => !disetujui.has(item.id))
      .map(({ id, nim, nama_mahasiswa, alasan }) => ({
         id,
         nim,
         nama_mahasiswa,
         alasan: alasan ?? "Status KRS baru saja berubah. Muat ulang halaman.",
      }));

   if (berhasil.length > 0) {
      await segarkanCache(berhasil.map((item) => item.nim));
   }

   return reply.send({
      success: true,
      message: `${berhasil.length} KRS disetujui${dilewati.length > 0 ? `, ${dilewati.length} dilewati` : ""}.`,
      data: { disetujui: berhasil.length, dilewati },
   });
};

export const kembalikanKrsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_krs: string };
   const body = request.body as { status_awal: "PENGAJUAN" | "DISETUJUI"; catatan?: string | null };
   const catatan = body.catatan?.trim();

   if (!catatan) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { catatan: "Catatan wajib diisi agar mahasiswa tahu yang harus diperbaiki." },
      });
   }

   const [krs, id_periode] = await Promise.all([getDetailRepository(prisma, params.id_krs), getIdPeriodeAktif(prisma)]);

   if (!krs) {
      return reply.status(404).send({ success: false, message: "KRS tidak ditemukan." });
   }

   if (Number(krs.id_periode) !== id_periode) {
      return reply.status(409).send({ success: false, message: "Hanya KRS pada periode aktif yang bisa dikembalikan." });
   }

   if (krs._count.krs_detail > 0) {
      return reply.status(409).send({ success: false, message: "KRS ini sudah memiliki nilai, jadi tidak bisa dikembalikan." });
   }

   const tersimpan = await kembalikanKrsRepository(prisma, {
      id: krs.id,
      status_awal: body.status_awal,
      catatan,
      user_modified: request.user?.preferred_username,
   });

   if (!tersimpan) {
      return reply.status(409).send({
         success: false,
         message: "Status KRS ini sudah berubah. Muat ulang halaman untuk melihat status terbarunya.",
      });
   }

   await segarkanCache([krs.riwayat_pendidikan.nim]);

   return reply.send({
      success: true,
      message: "KRS dikembalikan ke mahasiswa.",
   });
};
