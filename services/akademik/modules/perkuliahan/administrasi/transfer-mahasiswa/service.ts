import keyBy from "lodash/keyBy";
import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   cariMahasiswaRepository,
   deleteMatakuliahKonversiRepository,
   getAllRepository,
   getDaftarNilaiKonversiRepository,
   getDetailTransferMahasiswaRepository,
   getOptionsDetailTransferMahasiswaRepository,
   getOptionsFormsRepository,
   getPeriodeAktifRepository,
   hitungSKSDiakuiRepository,
   hitungUlangSKSDiakuiSetelahDeleteRepository,
   prepareDataTransferRepository,
   submitMatakuliahKonversiRepository,
   submitTransferMahasiswaRepository,
} from "./repository";
import { querystring } from "../../../../common/querystring";
import { LulusDoPayload } from "../../../../../types/lulus_do";
import { sanitizeNumericString, sanitizeString } from "../../../../common/helper";
import { RiwayatPendidikanPayload } from "../../../../../types/riwayat_pendidikan";
import { DateHelper } from "../../../../common/date";
import { MatakuliahKonversiPayload } from "../../../../../types/matakuliah_konversi";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { ID_SISTEM_KULIAH_REGULER } from "../../../data-pelengkap/perguruan-tinggi/sistem-kuliah/constants";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const filter = {
      take: Number(query.limit),
      skip: Number(query.limit) * Number(query.page),
      search: sanitizeString(query.search) ?? "",
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getOptionsFormsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const cariMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { keyword: string };

   const data = await cariMahasiswaRepository(prisma, query.keyword);

   return reply.send({
      success: true,
      data,
   });
};

export const submitTransferMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as LulusDoPayload & {
      nim_baru: number;
      id_prodi_tujuan: string;
   };
   const username = request.user?.preferred_username;

   const periode = await getPeriodeAktifRepository(prisma);

   const filter = {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      nim_baru: Number(sanitizeNumericString(body.nim_baru)),
      id_prodi_tujuan: body.id_prodi_tujuan,
      tahun_kurikulum: Number(String(periode?.id_periode)?.slice(0, -1)),
   };

   const { riwayatPendidikan, ipk, tahunKurikulum, duplicateNIM } = await prepareDataTransferRepository(prisma, filter);

   if (!tahunKurikulum) {
      return reply.status(400).send({
         success: false,
         message: `Tidak dapat melakukan transfer mahasiswa, tahun kurikulum belum diatur untuk angkatan ${String(periode?.id_periode)?.slice(0, -1)}.`,
      });
   }

   if (duplicateNIM > 0) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: {
            nim_baru: "Sudah terdaftar, silahkan gunakan yang lain",
         },
      });
   }

   const payloadLulusDO = {
      id_riwayat_pendidikan: riwayatPendidikan?.id,
      id_jenis_keluar: "2",
      tanggal_keluar: new Date(body.tanggal_keluar),
      id_periode_keluar: Number(periode?.id_periode),
      ipk,
      user_modified: username,
   } as LulusDoPayload;

   const payloadRiwayatPendidikan = {
      id_mahasiswa: riwayatPendidikan?.id_mahasiswa,
      nim: String(body.nim_baru),
      id_periode_masuk: Number(periode?.id_periode),
      tanggal_daftar: DateHelper.now(),
      id_perguruan_tinggi: "395e7c45-e1ce-488c-a18c-002b72a84071",
      id_prodi: body.id_prodi_tujuan,
      id_bidang_minat: undefined,
      sks_diakui: undefined,
      id_perguruan_tinggi_asal: "395e7c45-e1ce-488c-a18c-002b72a84071",
      id_prodi_asal: riwayatPendidikan?.program_studi.id_prodi_feeder,
      id_pembiayaan: 1,
      biaya_masuk: 0,
      id_tahun_kurikulum: tahunKurikulum?.id,
      id_sistem_kuliah: ID_SISTEM_KULIAH_REGULER,
      user_modified: username,
      id_jenis_pendaftaran: 2,
      id_jalur_masuk: undefined,
      id_registrasi_mahasiswa: "",
      id_status_mahasiswa: "A",
      id_jenis_keluar: "",
      angkatan: Number(String(periode?.id_periode)?.slice(0, -1)),
   } as RiwayatPendidikanPayload;

   await submitTransferMahasiswaRepository(prisma, payloadLulusDO, payloadRiwayatPendidikan);
   await forgetByPattern("GET:/perkuliahan/administrasi/transfer-mahasiswa*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const getDetailTransferMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_riwayat_pendidikan: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const [riwayatPendidikan, matkulKonversi] = await Promise.all([
            getDetailTransferMahasiswaRepository(prisma, params.id_riwayat_pendidikan),
            getDaftarNilaiKonversiRepository(prisma, params.id_riwayat_pendidikan),
         ]);

         return { ...riwayatPendidikan, matakuliah_konversi: matkulKonversi ?? [] };
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsDetailTransferMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as {
      id_program_studi: string;
      id_tahun_kurikulum: string;
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const { skala_nilai_kurikulum, matakuliah_kurikulum } = await getOptionsDetailTransferMahasiswaRepository(prisma, query);

         return { matakuliah_kurikulum, skala_nilai_kurikulum };
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitMatakuliahKonversiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as {
      id_program_studi: string;
      id_tahun_kurikulum: string;
      matakuliah_konversi: Array<MatakuliahKonversiPayload & { id_skala_nilai: string }>;
   };

   const { skala_nilai_kurikulum, matakuliah_kurikulum } = await getOptionsDetailTransferMahasiswaRepository(prisma, {
      id_program_studi: body.id_program_studi,
      id_tahun_kurikulum: body.id_tahun_kurikulum,
   });

   const skalaNilai = keyBy(skala_nilai_kurikulum, "id_skala_nilai");
   const groupMatkul = keyBy(matakuliah_kurikulum, "id");

   const payloadMatakuliahKonversi: MatakuliahKonversiPayload[] = [];
   let totalSKSDiakui: number = 0;

   for (const item of body.matakuliah_konversi) {
      const skala = skalaNilai[item.id_skala_nilai];
      const matkul = groupMatkul[item.id_matakuliah_kurikulum];

      payloadMatakuliahKonversi.push({
         id_riwayat_pendidikan: item.id_riwayat_pendidikan,
         kode_mk_asal: sanitizeString(item.kode_mk_asal) ?? "",
         nama_mk_asal: sanitizeString(item.nama_mk_asal) ?? "",
         sks_mk_asal: Number(item.sks_mk_asal),
         nilai_huruf_asal: sanitizeString(item.nilai_huruf_asal) ?? "",
         id_matakuliah_kurikulum: String(item.id_matakuliah_kurikulum),
         nilai_huruf: skala.skala_nilai.grade,
         nilai_angka: Number(skala.nilai_atas),
         nilai_indeks: Number(skala.bobot),
         nilai_bobot: Number(matkul.matakuliah.sks) * Number(skala.bobot),
         transkrip: item.transkrip as IyaTidak,
         user_modified: username,
      });

      totalSKSDiakui += Number(matkul.matakuliah.sks);
   }

   await submitMatakuliahKonversiRepository(prisma, payloadMatakuliahKonversi);
   await hitungSKSDiakuiRepository(prisma, String(payloadMatakuliahKonversi[0].id_riwayat_pendidikan), totalSKSDiakui);

   await forgetByPattern("GET:/perkuliahan/administrasi/transfer-mahasiswa*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const deleteMatakuliahKonversiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_matakuliah_konversi: string };
   const query = request.query as { id_riwayat_pendidikan: string };

   await deleteMatakuliahKonversiRepository(prisma, params.id_matakuliah_konversi);

   await hitungUlangSKSDiakuiSetelahDeleteRepository(prisma, query.id_riwayat_pendidikan);

   await forgetByPattern("GET:/perkuliahan/administrasi/transfer-mahasiswa*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};
