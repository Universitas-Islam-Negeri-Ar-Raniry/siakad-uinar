import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import {
   getAllRepository,
   getDetailRepository,
   getFormOptionsRepository,
   getOptionsListRepository,
   hitungDosenPengajarRepository,
   hitungPesertaKelasRepository,
   hitungPresensiMahasiswaRepository,
   upsertPresensiMahasiswaRepository,
} from "./repository";
import { formatJam, formatTanggal } from "../../../../common/date";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { PresensiMahasiswaPayload } from "../../../../../types/presensi_mahasiswa";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as Omit<querystring, "id_program_studi"> & { id_program_studi?: string | null };

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const { jadwal, total } = await getAllRepository(prisma, filter);

         const IDJadwal = jadwal?.map((item) => item?.id) ?? [];
         const IDKelasKuliah = jadwal?.map((item) => item?.id_kelas_kuliah) ?? [];

         const [presensiMahasiswa, pesertaKelas, dosenPengajar] = await Promise.all([
            hitungPresensiMahasiswaRepository(prisma, IDJadwal),
            hitungPesertaKelasRepository(prisma, IDKelasKuliah),
            hitungDosenPengajarRepository(prisma, IDKelasKuliah),
         ]);

         return {
            data:
               jadwal?.map((row) => {
                  const mahasiswa_hadir = presensiMahasiswa?.find((e) => e.id_kelas_kuliah_jadwal === row.id)?._count?._all ?? 0;
                  const peserta_kelas = pesertaKelas?.find((e) => e.id_kelas_kuliah === row.id_kelas_kuliah)?._count?._all ?? 0;
                  const dosen_pengajar = dosenPengajar?.find((e) => e.id_kelas_kuliah === row.id_kelas_kuliah)?._count?._all ?? 0;

                  return {
                     ...row,
                     jam_mulai: {
                        waktu: formatJam(row.jam_mulai?.waktu),
                     },
                     jam_selesai: {
                        waktu: formatJam(row.jam_selesai?.waktu),
                     },
                     mahasiswa_hadir,
                     peserta_kelas,
                     dosen_pengajar,
                  };
               }) ?? [],
            total,
         };
      },
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getOptionsListService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsListRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kelas_kuliah_jadwal: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const content = await getDetailRepository(prisma, params.id_kelas_kuliah_jadwal);

         return {
            ...content,
            tanggal: formatTanggal(content?.tanggal),
            jam_mulai: {
               waktu: formatJam(content?.jam_mulai?.waktu),
            },
            jam_selesai: {
               waktu: formatJam(content?.jam_selesai?.waktu),
            },
         };
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFormOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitPresensiMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as { id_kelas_kuliah_jadwal: string; presensi_mahasiswa: PresensiMahasiswaPayload[] };

   const payload = body.presensi_mahasiswa.map((item) => ({
      id_riwayat_pendidikan: item.id_riwayat_pendidikan,
      id_kelas_kuliah_jadwal: item.id_kelas_kuliah_jadwal,
      user_modified: username,
      id_status_hadir: item.id_status_hadir,
   }));

   await upsertPresensiMahasiswaRepository(prisma, payload);

   await forgetByPattern(`GET:/perkuliahan/kelas/jadwal-dan-presensi/${body.id_kelas_kuliah_jadwal}`);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};
