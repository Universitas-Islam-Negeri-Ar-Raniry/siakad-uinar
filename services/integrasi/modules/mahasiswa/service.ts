import type { FastifyReply } from "fastify";
import type { PrismaClient } from "../../../../generated/prisma/client";
import { galat } from "../../common/schema";
import { angkatanDariPeriode, tentukanStatus, type FilterMahasiswa } from "./aturan";
import { getDaftarRepository, getDetailRepository, getTotalRepository, type BarisDetail, type BarisMahasiswa } from "./repository";

const keKeluaran = (baris: BarisMahasiswa) => {
   const { id, kode, nama, tingkat_pend, fakultas } = baris.program_studi;

   return {
      nim: baris.nim,
      nama: baris.mahasiswa?.nama_mahasiswa ?? null,
      program_studi: { id, kode, nama, jenjang: tingkat_pend.jenjang },
      fakultas: { id: fakultas.id, kode: fakultas.kode, singkatan: fakultas.nama_singkat, nama: fakultas.nama },
      angkatan: angkatanDariPeriode(Number(baris.id_periode_masuk)),
      status: tentukanStatus(baris),
   };
};

const keSemester = ({ id_semester, semester, periode, status_mahasiswa }: BarisDetail["status_semester"][number]) => ({
   periode: { id_periode: Number(id_semester), nama: periode.nama },
   semester: semester === null ? null : Number(semester),
   status: { kode: status_mahasiswa.id, nama: status_mahasiswa.nama },
});

export const getDetailService = async (prisma: PrismaClient, nim: string, reply: FastifyReply) => {
   const baris = await getDetailRepository(prisma, nim);

   if (!baris) return reply.status(404).send(galat("Mahasiswa tidak ditemukan"));

   const biodata = baris.mahasiswa;
   const negara = biodata?.negara;

   return {
      success: true,
      data: {
         ...keKeluaran(baris),
         jenis_kelamin: biodata?.jenis_kelamin ?? null,
         tempat_lahir: biodata?.tempat_lahir ?? null,
         tanggal_lahir: biodata?.tanggal_lahir ? new Date(biodata.tanggal_lahir).toISOString().slice(0, 10) : null,
         kewarganegaraan: negara ? { kode: negara.id, nama: negara.nama } : null,
         status_semester: baris.status_semester.map(keSemester),
      },
   };
};

export const getDaftarService = async (prisma: PrismaClient, query: FilterMahasiswa & { page: number; limit: number }) => {
   const { page, limit, ...filter } = query;
   const [daftar, total] = await Promise.all([
      getDaftarRepository(prisma, filter, limit, (page - 1) * limit),
      getTotalRepository(prisma, filter),
   ]);

   return { success: true, data: daftar.map(keKeluaran), meta: { page, limit, total } };
};
