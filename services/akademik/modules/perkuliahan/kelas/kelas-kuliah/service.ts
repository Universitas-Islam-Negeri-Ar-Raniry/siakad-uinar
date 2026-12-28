import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import {
   cariMatakuliahRepository,
   checkBentrokJadwal,
   checkDuplicateKelasKuliah,
   createRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsRepository,
   getPengajaranDosenRepository,
   syncDosenPengajar,
   syncJadwalPerkuliahan,
   syncSebaranProdi,
   updateRepository,
   deleteSebaranProdiRepository,
   getDetailKelasRepository,
   getDetailOverviewRepository,
   getDosenPengajarRepository,
   getJadwalPerkuliahanRepository,
   syncKontrakKuliahRepository,
   getKontrakKuliahRepository,
   getDetailJadwalPerkuliahanRepository,
   getOptionsJadwalPerkuliahanRepository,
   getDetailDosenPengajarRepository,
   insertDosenPengajarRepository,
   checkBentrokJadwalPengganti,
   updateJadwalPerkuliahanRepository,
   getPresensiKelasRepository,
   getKesanPerkuliahanRepository,
   getNilaiPerkuliahanRepository,
   getPesertaKelasRepository,
   syncPresensiKelasRepository,
   updateKRSDetailRepository,
   getNilaiLulusKRSDetailRepository,
   updateSKSLulusSemesterRepository,
} from "./repository";
import { KelasKuliahPayload } from "../../../../../types/kelas_kuliah";
import { sanitizeString } from "../../../../common/helper";
import { DateHelper, getTanggalByHari } from "../../../../common/date";
import { KelasKuliahDosenPengajarPayload } from "../../../../../types/kelas_kuliah_dosen_pengajar";
import dayjs from "dayjs";
import { KelasKuliahJadwalPayload } from "../../../../../types/kelas_kuliah_jadwal";
import { KontrakKuliahPayload } from "../../../../../types/kontrak_kuliah";
import { encode } from "html-entities";
import { KrsDetailPayload } from "../../../../../types/krs_detail";
import { StatusKrs } from "../../../../../types/status_krs";
import { LulusMatkul } from "../../../../../types/lulus_matkul";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { ID_METODE_PEMBELAJARAN_DOSEN_TUNGGAL } from "./constants";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { limit: number; page: number; search: string; id_program_studi: string; id_periode: number };

   const take = query.limit;
   const skip = take * query.page;
   const params = {
      search: query?.search?.trim()?.toLowerCase() ?? "",
      id_program_studi: query?.id_program_studi || null,
      id_periode: query?.id_periode ?? null,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, take, skip, params),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const cariMatakuliahService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_program_studi: string; id_tahun_kurikulum: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await cariMatakuliahRepository(prisma, query.id_program_studi, query.id_tahun_kurikulum),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as KelasKuliahPayload & {
      jadwal: KelasKuliahDosenPengajarPayload & {
         nip_dosen_pengajar: { value: string; label: string };
      };
      roster: KelasKuliahJadwalPayload & {
         id_ruang_kuliah: { value: string; label: string } | string | null;
         id_hari: number;
      };
      sebaran_prodi: {
         checkall: boolean;
         items: {
            id_fakultas: boolean;
            id_prodi: string;
         }[];
      };
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   let id_kelas_kuliah: string = "";

   await prisma.$transaction(async (tx) => {
      const duplicate = await checkDuplicateKelasKuliah(
         tx as PrismaClient,
         body.id_program_studi,
         body.id_matakuliah,
         body.id_periode,
         body.id_tahun_kurikulum,
         sanitizeString(body.nama) ?? "",
      );

      if (duplicate) {
         validationError.errors.id_program_studi = "Program studi sudah terdaftar";
         validationError.errors.id_matakuliah = "Mata kuliah sudah terdaftar";
         validationError.errors.id_periode = "Periode sudah terdaftar";
         validationError.errors.id_tahun_kurikulum = "Tahun kurikulum sudah terdaftar";
         validationError.errors.nama = "Nama kelas sudah terdaftar";
         return;
      }

      const nipDosen = sanitizeString(body.jadwal.nip_dosen_pengajar?.value ?? "") ?? "";

      const rawRuangKuliah = body.roster.id_ruang_kuliah;
      const idRuangKuliah =
         rawRuangKuliah && typeof rawRuangKuliah === "object"
            ? String((rawRuangKuliah as { value: string }).value ?? "")
            : String(rawRuangKuliah ?? "");

      const idJamMulai = body.roster.id_jam_mulai ?? "";
      const idJamSelesai = body.roster.id_jam_selesai ?? "";
      const idJenisPertemuan = sanitizeString(body.roster.id_jenis_pertemuan) ?? "";
      const idHari = Number(body.roster?.id_hari ?? 0);
      const tanggalMulaiMasukKelas = getTanggalByHari(body.tanggal_mulai ? dayjs(body.tanggal_mulai).format("YYYY-MM-DD") : "", idHari);

      const payloadTanggal = Array.from(
         { length: body.jumlah_pertemuan },
         (_, index) => new Date(dayjs(tanggalMulaiMasukKelas).add(index, "week").format("YYYY-MM-DD")),
      );

      const bentrokJadwal = await checkBentrokJadwal(
         tx as PrismaClient,
         idJamMulai,
         idJamSelesai,
         payloadTanggal,
         nipDosen,
         idRuangKuliah,
         body.id_periode,
      );

      if (bentrokJadwal.dosen.length > 0) {
         validationError.errors["jadwal/nip_dosen_pengajar"] = bentrokJadwal.dosen[0];
         return;
      }

      if (bentrokJadwal.ruangan.length > 0) {
         validationError.errors["roster/id_ruang_kuliah"] = bentrokJadwal.ruangan[0];
         return;
      }

      if (bentrokJadwal.dosen.length > 0 || bentrokJadwal.ruangan.length > 0) {
         validationError.errors["jadwal/nip_dosen_pengajar"] = bentrokJadwal.dosen[0];
         validationError.errors["roster/id_ruang_kuliah"] = bentrokJadwal.ruangan[0];
         return;
      }

      const kelasKuliah = await createRepository(tx as PrismaClient, {
         id_program_studi: body.id_program_studi,
         id_matakuliah: body.id_matakuliah,
         id_periode: body.id_periode,
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         nama: sanitizeString(body.nama) ?? "",
         id_sistem_kuliah: body.id_sistem_kuliah,
         kapasitas: body.kapasitas,
         tanggal_mulai: body.tanggal_mulai ? new Date(body.tanggal_mulai) : undefined,
         tanggal_selesai: body.tanggal_selesai ? new Date(body.tanggal_selesai) : undefined,
         jumlah_pertemuan: body.jumlah_pertemuan,
         id_lingkup_kelas: body.id_lingkup_kelas,
         id_mode_kelas: body.id_mode_kelas,
         is_mbkm: body.is_mbkm,
         nama_kelas_mbkm: sanitizeString(body.nama_kelas_mbkm) ?? "",
         tanggal_tutup_mbkm: body.tanggal_tutup_mbkm ? new Date(body.tanggal_tutup_mbkm) : undefined,
         create_at: DateHelper.now(),
         user_modified: username,
         id_kurikulum_prodi: body.id_kurikulum_prodi,
      });

      const dosenPengajar = await syncDosenPengajar(tx as PrismaClient, {
         id_kelas_kuliah: kelasKuliah.id,
         id_metode_pembelajaran: body.jadwal.id_metode_pembelajaran,
         nip_dosen_pengajar: nipDosen,
         nama_dosen_pengajar: sanitizeString(body.jadwal.nip_dosen_pengajar?.label?.split(" - ")[1] ?? "") ?? "",
         user_modified: username,
      });

      if (idJamMulai && idJamSelesai && idRuangKuliah && idJenisPertemuan) {
         const payloadJadwal = Array.from({ length: body.jumlah_pertemuan }, (_, index) => ({
            sesi: index + 1,
            tanggal: new Date(dayjs(tanggalMulaiMasukKelas).add(index, "week").format("YYYY-MM-DD")),
            id_jam_mulai: idJamMulai,
            id_jam_selesai: idJamSelesai,
            id_ruang_kuliah: idRuangKuliah,
            user_modified: username,
            id_kelas_kuliah: kelasKuliah.id,
            id_jenis_pertemuan: idJenisPertemuan,
            id_kelas_kuliah_dosen_pengajar: dosenPengajar.id,
            id_periode: body.id_periode,
         }));

         await syncJadwalPerkuliahan(tx as PrismaClient, payloadJadwal);
      }

      const payloadSebaranProdi = [
         ...body.sebaran_prodi.items
            .filter((e) => e.id_prodi && e.id_prodi !== body.id_program_studi)
            .map((item) => ({
               id_kelas_kuliah: kelasKuliah.id,
               id_program_studi: item.id_prodi,
               user_modified: username,
            })),
         {
            id_kelas_kuliah: kelasKuliah.id,
            id_program_studi: body.id_program_studi,
            user_modified: username,
         },
      ];

      await syncSebaranProdi(tx as PrismaClient, payloadSebaranProdi);

      id_kelas_kuliah = kelasKuliah.id;
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/kelas/kelas-kuliah*");
   await forgetByPattern("GET:/portal/mahasiswa/pengisian-kartu-rencana-studi/daftar-kelas*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
      data: { id_kelas_kuliah },
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as KelasKuliahPayload & {
      jadwal: KelasKuliahDosenPengajarPayload & {
         nip_dosen_pengajar: { value: string; label: string };
      };
      roster: KelasKuliahJadwalPayload & {
         id_ruang_kuliah: { value: string; label: string } | string | null;
         id_hari: number;
      };
      sebaran_prodi: {
         checkall: boolean;
         items: {
            id_fakultas: boolean;
            id_prodi: string;
         }[];
      };
      id_matakuliah: {
         value: number;
         label: string;
         sks: number;
      };
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   let id_kelas_kuliah: string = "";

   await prisma.$transaction(async (tx) => {
      const duplicate = await checkDuplicateKelasKuliah(
         tx as PrismaClient,
         body.id_program_studi,
         String(body.id_matakuliah.value),
         body.id_periode,
         body.id_tahun_kurikulum,
         sanitizeString(body.nama) ?? "",
         params.id,
      );

      if (duplicate) {
         validationError.errors.id_program_studi = "Program studi sudah terdaftar";
         validationError.errors.id_matakuliah = "Mata kuliah sudah terdaftar";
         validationError.errors.id_periode = "Periode sudah terdaftar";
         validationError.errors.id_tahun_kurikulum = "Tahun kurikulum sudah terdaftar";
         validationError.errors.nama = "Nama kelas sudah terdaftar";
         return;
      }

      const nipDosen = sanitizeString(body.jadwal.nip_dosen_pengajar?.value ?? "") ?? "";

      const rawRuangKuliah = body.roster.id_ruang_kuliah;
      const idRuangKuliah =
         rawRuangKuliah && typeof rawRuangKuliah === "object"
            ? String((rawRuangKuliah as { value: string }).value ?? "")
            : String(rawRuangKuliah ?? "");

      const idJamMulai = body.roster.id_jam_mulai ?? "";
      const idJamSelesai = body.roster.id_jam_selesai ?? "";
      const idJenisPertemuan = sanitizeString(body.roster.id_jenis_pertemuan) ?? "";
      const idHari = Number(body.roster?.id_hari ?? 0);
      const tanggalMulaiMasukKelas = getTanggalByHari(body.tanggal_mulai ? dayjs(body.tanggal_mulai).format("YYYY-MM-DD") : "", idHari);

      const payloadTanggal = Array.from(
         { length: body.jumlah_pertemuan },
         (_, index) => new Date(dayjs(tanggalMulaiMasukKelas).add(index, "week").format("YYYY-MM-DD")),
      );

      const bentrokJadwal = await checkBentrokJadwal(
         tx as PrismaClient,
         idJamMulai,
         idJamSelesai,
         payloadTanggal,
         nipDosen,
         idRuangKuliah,
         body.id_periode,
         params.id,
      );

      if (bentrokJadwal.dosen.length > 0) {
         validationError.errors["jadwal/nip_dosen_pengajar"] = bentrokJadwal.dosen[0];
         return;
      }

      if (bentrokJadwal.ruangan.length > 0) {
         validationError.errors["roster/id_ruang_kuliah"] = bentrokJadwal.ruangan[0];
         return;
      }

      if (bentrokJadwal.dosen.length > 0 || bentrokJadwal.ruangan.length > 0) {
         validationError.errors["jadwal/nip_dosen_pengajar"] = bentrokJadwal.dosen[0];
         validationError.errors["roster/id_ruang_kuliah"] = bentrokJadwal.ruangan[0];
         return;
      }

      await updateRepository(tx as PrismaClient, params.id, {
         id_program_studi: body.id_program_studi,
         id_matakuliah: String(body.id_matakuliah.value),
         id_periode: body.id_periode,
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         nama: sanitizeString(body.nama) ?? "",
         id_sistem_kuliah: body.id_sistem_kuliah,
         kapasitas: body.kapasitas,
         tanggal_mulai: body.tanggal_mulai ? new Date(body.tanggal_mulai) : undefined,
         tanggal_selesai: body.tanggal_selesai ? new Date(body.tanggal_selesai) : undefined,
         jumlah_pertemuan: body.jumlah_pertemuan,
         id_lingkup_kelas: body.id_lingkup_kelas,
         id_mode_kelas: body.id_mode_kelas,
         is_mbkm: body.is_mbkm,
         nama_kelas_mbkm: sanitizeString(body.nama_kelas_mbkm) ?? "",
         tanggal_tutup_mbkm: body.tanggal_tutup_mbkm ? new Date(body.tanggal_tutup_mbkm) : undefined,
         create_at: DateHelper.now(),
         user_modified: username,
         id_kurikulum_prodi: body.id_kurikulum_prodi,
      });

      const dosenPengajar = await syncDosenPengajar(tx as PrismaClient, {
         id_kelas_kuliah: params.id,
         id_metode_pembelajaran: body.jadwal.id_metode_pembelajaran,
         nip_dosen_pengajar: nipDosen,
         nama_dosen_pengajar: sanitizeString(body.jadwal.nip_dosen_pengajar?.label?.split(" - ")[1] ?? "") ?? "",
         user_modified: username,
      });

      if (idJamMulai && idJamSelesai && idRuangKuliah && idJenisPertemuan) {
         const payloadJadwal = Array.from({ length: body.jumlah_pertemuan }, (_, index) => ({
            sesi: index + 1,
            tanggal: new Date(dayjs(tanggalMulaiMasukKelas).add(index, "week").format("YYYY-MM-DD")),
            id_jam_mulai: idJamMulai,
            id_jam_selesai: idJamSelesai,
            id_ruang_kuliah: idRuangKuliah,
            user_modified: username,
            id_kelas_kuliah: params.id,
            id_jenis_pertemuan: idJenisPertemuan,
            id_kelas_kuliah_dosen_pengajar: dosenPengajar.id,
            id_periode: body.id_periode,
         }));

         await syncJadwalPerkuliahan(tx as PrismaClient, payloadJadwal);
      }

      const payloadSebaranProdi = [
         ...body.sebaran_prodi.items
            .filter((e) => e.id_prodi && e.id_prodi !== body.id_program_studi)
            .map((item) => ({
               id_kelas_kuliah: params.id,
               id_program_studi: item.id_prodi,
               user_modified: username,
            })),
         {
            id_kelas_kuliah: params.id,
            id_program_studi: body.id_program_studi,
            user_modified: username,
         },
      ];

      await deleteSebaranProdiRepository(tx as PrismaClient, params.id);

      await syncSebaranProdi(tx as PrismaClient, payloadSebaranProdi);

      id_kelas_kuliah = params.id;
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/kelas/kelas-kuliah*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
      data: { id_kelas_kuliah },
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);
   await forgetByPattern("GET:/perkuliahan/kelas/kelas-kuliah*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getPengajaranDosenService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.query as { nip_dosen: string; id_periode: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getPengajaranDosenRepository(prisma, params.nip_dosen, params.id_periode),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailKelasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailKelasRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailOverviewService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailOverviewRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDosenPengajarService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as {
      id_kelas_kuliah: string;
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDosenPengajarRepository(prisma, query.id_kelas_kuliah),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getJadwalPerkuliahanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as {
      id_kelas_kuliah: string;
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getJadwalPerkuliahanRepository(prisma, query.id_kelas_kuliah),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitKontrakKuliahService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as KontrakKuliahPayload;
   const username = request.user?.preferred_username;

   await syncKontrakKuliahRepository(prisma, {
      id_kelas_kuliah: body.id_kelas_kuliah,
      isi_kontrak: encode(sanitizeString(body.isi_kontrak) ?? ""),
      dokumen: sanitizeString(body.dokumen) ?? "",
      user_modified: username,
   });

   await forgetByPattern("GET:/perkuliahan/kelas/kelas-kuliah*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const getKontrakKuliahService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_kelas_kuliah: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getKontrakKuliahRepository(prisma, query.id_kelas_kuliah),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailJadwalPerkuliahanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailJadwalPerkuliahanRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsJadwalPerkuliahanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsJadwalPerkuliahanRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const updateJadwalPerkuliahanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as KelasKuliahJadwalPayload & {
      dosen_pengajar: { value: string; label: string };
      id_ruang_kuliah: { value: string; label: string };
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   let id_kelas_kuliah_dosen_pengajar = body.id_kelas_kuliah_dosen_pengajar;

   await prisma.$transaction(async (tx) => {
      const getDetailDosenPengajar = await getDetailDosenPengajarRepository(tx as PrismaClient, body.id_kelas_kuliah_dosen_pengajar);

      if (getDetailDosenPengajar?.nip_dosen_pengajar !== body.dosen_pengajar.value) {
         const bentrokJadwal = await checkBentrokJadwalPengganti(
            tx as PrismaClient,
            body.id_jam_mulai ?? "",
            body.id_jam_selesai ?? "",
            [new Date(dayjs(body.tanggal).format("YYYY-MM-DD"))],
            sanitizeString(body.dosen_pengajar.value) ?? "",
            body.id_ruang_kuliah.value,
            body.id_periode,
            params.id,
         );

         if (bentrokJadwal.dosen.length > 0) {
            validationError.errors["dosen_pengajar"] = bentrokJadwal.dosen[0];
            return;
         }

         if (bentrokJadwal.ruangan.length > 0) {
            validationError.errors["id_ruang_kuliah"] = bentrokJadwal.ruangan[0];
            return;
         }

         if (bentrokJadwal.dosen.length > 0 || bentrokJadwal.ruangan.length > 0) {
            validationError.errors["dosen_pengajar"] = bentrokJadwal.dosen[0];
            validationError.errors["id_ruang_kuliah"] = bentrokJadwal.ruangan[0];
            return;
         }

         const newDosenPengajar = await insertDosenPengajarRepository(tx as PrismaClient, {
            id_kelas_kuliah: body.id_kelas_kuliah,
            id_metode_pembelajaran: getDetailDosenPengajar?.id_metode_pembelajaran ?? ID_METODE_PEMBELAJARAN_DOSEN_TUNGGAL,
            nip_dosen_pengajar: sanitizeString(body.dosen_pengajar.value) ?? "",
            nama_dosen_pengajar: sanitizeString(body.dosen_pengajar.label.split(" - ")?.[1]) ?? "",
            create_at: DateHelper.now(),
            user_modified: username,
            status: "PENGGANTI",
         });

         id_kelas_kuliah_dosen_pengajar = newDosenPengajar.id;
      }

      await updateJadwalPerkuliahanRepository(tx as PrismaClient, params.id, {
         id_jam_mulai: body.id_jam_mulai,
         id_jam_selesai: body.id_jam_selesai,
         id_ruang_kuliah: body.id_ruang_kuliah.value,
         update_at: DateHelper.now(),
         user_modified: username,
         id_kelas_kuliah: body.id_kelas_kuliah,
         id_jenis_pertemuan: body.id_jenis_pertemuan,
         sesi: body.sesi,
         tanggal: new Date(dayjs(body.tanggal).format("YYYY-MM-DD")),
         id_kelas_kuliah_dosen_pengajar,
         status_jadwal: "TERJADWAL",
         rencana_materi: sanitizeString(encode(body.rencana_materi)) ?? "",
         realisasi_materi: sanitizeString(encode(body.realisasi_materi)) ?? "",
         id_periode: body.id_periode,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/kelas/kelas-kuliah*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getPresensiKelasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_kelas_kuliah: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getPresensiKelasRepository(prisma, query.id_kelas_kuliah),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getKesanPerkuliahanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_kelas_kuliah: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getKesanPerkuliahanRepository(prisma, query.id_kelas_kuliah),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getNilaiPerkuliahanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as {
      id_kelas_kuliah: string;
      id_periode: number;
      id_matakuliah: string;
      id_program_studi: string;
      id_tahun_kurikulum: string;
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getNilaiPerkuliahanRepository(prisma, query),
   });

   return reply.send({
      success: true,
      data: {
         query,
         ...data,
      },
   });
};

export const getPesertaKelasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_kelas_kuliah: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getPesertaKelasRepository(prisma, query.id_kelas_kuliah),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitPresensiKelasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   type StatusKehadiran = "HADIR" | "IZIN" | "SAKIT" | "ALFA";

   const body = request.body as {
      id_kelas_kuliah_jadwal: string;
      status: Record<string, StatusKehadiran>;
   };
   const username = request.user?.preferred_username;

   const payload = Object.entries(body.status).map(([key, status]) => ({
      id_riwayat_pendidikan: key,
      id_kelas_kuliah_jadwal: body.id_kelas_kuliah_jadwal,
      status,
      user_modified: username,
   }));

   await syncPresensiKelasRepository(prisma, payload);
   await forgetByPattern("GET:/perkuliahan/kelas/kelas-kuliah*");

   return reply.send({
      success: true,
      message: "Data presensi berhasil diperbaharui.",
   });
};

type SkalaNilai = {
   bobot: number;
   nilai_bawah: number;
   nilai_atas: number;
   skala_nilai: {
      grade: string;
   };
};

export const submitNilaiPerkuliahanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as {
      id_matakuliah: string;
      id_tahun_kurikulum: string;
      sks: number;
      id_periode: number;
      nilai: {
         id_kelas_kuliah: string;
         id_krs: string;
         nilai_detail: {
            bobot: number;
            id_krs_detail: string;
            id_rencana_evaluasi: string;
            id_unsur_nilai: string;
            nilai: number;
         }[];
         krs: {
            riwayat_pendidikan: {
               id: string;
               program_studi: {
                  kurikulum_prodi: {
                     id_tahun_kurikulum: string;
                     matakuliah_kurikulum: {
                        id_matakuliah: string;
                        skala_nilai: {
                           grade: string;
                        };
                     }[];
                  }[];
               };
            };
         };
      }[];
      skala_nilai_kurikulum: SkalaNilai[];
   };
   const username = request.user?.preferred_username;

   const hitungNilaiAngka = (content: { nilai: number; bobot: number }[]) => {
      const nilai = content.reduce((total, row) => total + ((Number(row?.bobot) || 0) * (Number(row?.nilai) || 0)) / 100, 0);

      return (Number(nilai) || 0) ?? 0;
   };

   const getSkalaNilai = (nilai: number, skalaNilai: SkalaNilai[]): { bobot: number; grade: string } | null => {
      const result = skalaNilai.find((item) => nilai >= Number(item.nilai_bawah) && nilai <= Number(item.nilai_atas));

      if (!result) {
         return null;
      }

      return {
         bobot: Number(result.bobot),
         grade: result.skala_nilai.grade,
      };
   };

   const isNilaiLulus = (bobot: number, minimalGrade: string, skalaNilai: SkalaNilai[]): boolean => {
      const minimal = skalaNilai.find((item) => item.skala_nilai.grade === minimalGrade);

      if (!minimal) {
         return false;
      }

      return bobot >= Number(minimal.bobot);
   };

   const payloadKRSDetail: KrsDetailPayload[] = [];

   for (const item of body.nilai) {
      const nilai_angka = hitungNilaiAngka(item.nilai_detail);
      const hasil_skala_nilai = getSkalaNilai(nilai_angka, body.skala_nilai_kurikulum);

      const kurikulumProdi = item.krs.riwayat_pendidikan.program_studi.kurikulum_prodi.find(
         (kp) => kp.id_tahun_kurikulum === body.id_tahun_kurikulum,
      );
      const mkKurikulum = kurikulumProdi?.matakuliah_kurikulum.find((mk) => String(mk.id_matakuliah) === String(body.id_matakuliah));

      const nilai_indeks = Number(hasil_skala_nilai?.bobot || 0) ?? 0;

      const nilai_huruf = hasil_skala_nilai?.grade;
      const is_lulus = isNilaiLulus(nilai_indeks, mkKurikulum?.skala_nilai.grade ?? "", body.skala_nilai_kurikulum);

      payloadKRSDetail.push({
         id_krs: item.id_krs,
         id_kelas_kuliah: item.id_kelas_kuliah,
         status: "DISETUJUI" as StatusKrs,
         nilai_detail: item.nilai_detail ?? [],
         nilai_angka,
         nilai_huruf,
         is_lulus: (is_lulus ? "LULUS" : "TIDAK_LULUS") as LulusMatkul,
         user_modified: username,
         nilai_indeks,
         nilai_bobot: nilai_indeks * (body.sks ?? 0),
         transkrip: (is_lulus ? "IYA" : "TIDAK") as IyaTidak,
      });
   }

   if (payloadKRSDetail.length > 0) {
      await prisma.$transaction(async (tx) => {
         await updateKRSDetailRepository(tx as PrismaClient, payloadKRSDetail);

         const IDRiwayatPendidikan: string[] = body.nilai.map((item) => item.krs.riwayat_pendidikan.id);

         const daftarSKSLulus = await getNilaiLulusKRSDetailRepository(tx as PrismaClient, {
            id_riwayat_pendidikan: IDRiwayatPendidikan,
            id_periode: body.id_periode,
         });

         const payloadStatuSemester: { id_riwayat_pendidikan: string; id_semester: number; sks_lulus: number }[] = daftarSKSLulus.map(
            (item) => ({
               id_riwayat_pendidikan: item.id_riwayat_pendidikan,
               id_semester: body.id_periode,
               sks_lulus: item.sks,
            }),
         );

         await updateSKSLulusSemesterRepository(tx as PrismaClient, payloadStatuSemester);
      });
   }

   await forgetByPattern("GET:/perkuliahan/kelas/kelas-kuliah*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};
