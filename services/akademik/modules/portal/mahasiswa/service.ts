import { FastifyReply, FastifyRequest } from "fastify";
import { querystring } from "../../../common/querystring";
import { feederRequest, readSyncState, writeSyncState } from "../../../helpers/feeder.helper";
import { parseFeederDate } from "../../../helpers/feeder-date";
import { Jeniskelamin } from "../../../../types/jeniskelamin";
import { IyaTidak } from "../../../../types/iya_tidak";
import {
   cariKecamatanRepository,
   checkDuplicateEmailMahasiswa,
   checkDuplicateNIKMahasiswa,
   checkDuplicateNIMRiwayatPendidikan,
   checkDuplicateNISNMahasiswa,
   checkDuplicateNPWPMahasiswa,
   createRepository,
   createRiwayatPendidikanRepository,
   createStatusSemesterRepository,
   deleteStatusSemesterDelete,
   getAllRepository,
   getDetailKelasKuliahRepository,
   getDetailRepository,
   getEnrolledKelasKuliahJadwalRepository,
   getKRSPeriodeRepository,
   isPeriodeAktifRepository,
   getKRSDetailUntukDihapusRepository,
   KRSTidakDapatDiubahError,
   getKurikulumMahasiswaRepository,
   getKurikulumProdiRepository,
   getMahasiswaStatusSemester,
   getOptionsRepository,
   getProdiMahasiswa,
   getOptionsStatusSemesterRepository,
   getPeriodeAktifRepository,
   getStatusSemesterRepository,
   hitungStatusSemesterSebelumnya,
   hitungTotalSKSSemester,
   syncKRSDetailRepository,
   syncKRSRepository,
   updateAyahRepository,
   updateIbuRepository,
   updateWaliRepository,
   getKRSUntukDiajukanRepository,
   submitAjukanKRSRepository,
   deleteKRSDetailRepository,
   getKartuRencanaStudiRepository,
   handleDownloadMahasiswaRepository,
   handleDownloadAyahRepository,
   handleDownloadIbuRepository,
   handleDownloadWaliRepository,
   handleDownloadRiwayatPendidikanRepository,
   getTahunAjaranRepository,
   getJalurPendaftaranRepository,
   getProgramStudiRepository,
   getJenisPendaftaranRepository,
   getJalurMasukRepository,
   getPembiayaanRepository,
   getSistemKuliahRepository,
   getPeriodeRepository,
   getOptionsSidebarFilterRepository,
   getStatusSemesterMahasiswaRepository,
   getDaftarKelasRepository,
   getPeriodeAktifPerkuliahanRepository,
   getTingkatPendidikanMahasiswaRepository,
   getGrafikSKSDiambilMahasiswaRepository,
   getKartuHasilStudiRepository,
   getTranskripRepository,
   hitungTotalSKSKurikulumMahasiswaRepository,
   getTranskripOBERepository,
   getNilaiKuliahRepository,
   getBerhentiStudiRepository,
   getPengambilanMatakuliahRepository,
   getWisudaRepository,
   hitungSKSTempuhMahasiswaRepository,
   hitungPerbandinganNilaiRepository,
   getDetailStatusSemesterRepository,
   updateStatusSemesterRepository,
   getFinalisasiMKRepository,
   submitFinalisasiMKRepository,
   getDaftarMatakuliahKonversiRepository,
   submitFinalisasiMKMatakuliahKonversiRepository,
   updateStatusRiwayatPendidikanRepository,
   restoreRiwayatPendidikanStatusMahasiswaRepository,
   getPrepareDataHitungUlangStatusSemesterRepository,
   submitHitungUlangStatusSemesterRepository,
   getCariMahasiswaRepository,
   getDaftarStatusSemesterMahasiswaRepository,
   getDaftarSuntingKRSRepository,
   updateRiwayatPendidikanRepository,
   updateRepository,
   getConfigAddMatakuliahSuntigKRSRepository,
   upsertKRSRepository,
   createKRSDetailSuntingKRSRepository,
   isiKursiKelasRepository,
   KapasitasKelasTerpenuhiError,
   deleteSuntigKRSRepository,
   getPengisianKRSDaftarKRSTersimpanRepository,
} from "./repository";
import { MahasiswaPayload } from "../../../../types/mahasiswa";
import { sanitizeString } from "../../../common/helper";
import { AyahPayload } from "../../../../types/ayah";
import { IbuPayload } from "../../../../types/ibu";
import { WaliPayload } from "../../../../types/wali";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { RiwayatPendidikanPayload } from "../../../../types/riwayat_pendidikan";
import { DateHelper } from "../../../common/date";
import { StatusSemesterPayload } from "../../../../types/status_semester";
import { status_krs, StatusKrs } from "../../../../types/status_krs";
import { KrsDetailPayload } from "../../../../types/krs_detail";
import { kelompokkanMengulang } from "./mk-mengulang";
import { forgetByPattern, remember, segarkanCacheKrsMahasiswa } from "../../../helpers/redis/cache";
import { buildCacheKey } from "../../../helpers/redis/cache-key";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { PayloadSuntingKRS } from "./schema";
import { alasanKelasTidakBisaDiubah, alasanTidakBisaDiajukan, alasanTidakBisaDisunting } from "./aturan-krs";
import { LulusMatkul } from "../../../../types/lulus_matkul";
import { ID_SISTEM_KULIAH_REGULER } from "../../data-pelengkap/perguruan-tinggi/sistem-kuliah/constants";

dayjs.extend(utc);

export const getAllService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & {
      search: string;
      id_program_studi: string;
      angkatan: string;
      status_mahasiswa: string;
      id_fakultas?: string;
   };

   const take = Number(query.limit);
   const skip = Number(query.page);
   const params = {
      search: query.search ?? "",
      id_program_studi: query.id_program_studi || undefined,
      angkatan: Number(query.angkatan) ?? 0,
      status_mahasiswa: query.status_mahasiswa ?? "",
      id_fakultas: query.id_fakultas || undefined,
      cakupan: request.cakupanProdi,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: () => getAllRepository(prisma, take, skip, params),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getOptionsService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: () => getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const id_riwayat_pendidikan = (
      request.params as {
         id_riwayat_pendidikan: string;
      }
   ).id_riwayat_pendidikan;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const periodeAktif = await getPeriodeAktifPerkuliahanRepository(prisma);

         const params: { id_riwayat_pendidikan: string; id_periode: number } = {
            id_riwayat_pendidikan,
            id_periode: Number(periodeAktif?.id_periode),
         };

         const result = await getDetailRepository(prisma, params);

         if (!result) {
            return null;
         }

         const { mahasiswa, ...riwayat_pendidikan } = result;

         const pembimbingAkademik = riwayat_pendidikan?.pembimbing_akademik;
         const dosenPembimbing = pembimbingAkademik?.length > 0 ? pembimbingAkademik[0]?.periode_bimbingan?.dosen_pembimbing : {};

         return {
            riwayat_pendidikan: {
               ...riwayat_pendidikan,
               pembimbing_akademik: dosenPembimbing,
            },
            mahasiswa,
            ayah: mahasiswa?.ayah ?? null,
            ibu: mahasiswa?.ibu ?? null,
            wali: mahasiswa?.wali ?? null,
         };
      },
   });

   if (!data) {
      return reply.status(404).send({
         success: false,
         message: "Data tidak ditemukan",
      });
   }

   return reply.send({
      success: true,
      data,
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_riwayat_pendidikan: string };
   const body = request.body as {
      riwayat_pendidikan: RiwayatPendidikanPayload;
      mahasiswa: MahasiswaPayload;
      ayah: AyahPayload;
      ibu: IbuPayload;
      wali: WaliPayload;
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   const duplicateEmail = await checkDuplicateEmailMahasiswa(
      prisma,
      sanitizeString(body.mahasiswa.email) ?? "",
      body.riwayat_pendidikan.id_mahasiswa || undefined,
   );

   if (duplicateEmail) {
      validationError.errors["mahasiswa/email"] = "Email sudah digunakan";
   }

   if (sanitizeString(body.mahasiswa.npwp)) {
      const duplicateNPWP = await checkDuplicateNPWPMahasiswa(
         prisma,
         sanitizeString(body.mahasiswa.npwp) ?? "",
         body.riwayat_pendidikan.id_mahasiswa || undefined,
      );

      if (duplicateNPWP) {
         validationError.errors["mahasiswa/npwp"] = "NPWP sudah digunakan";
      }
   }

   const duplicateNIM = await checkDuplicateNIMRiwayatPendidikan(
      prisma,
      sanitizeString(body.riwayat_pendidikan.nim) ?? "",
      params.id_riwayat_pendidikan,
   );

   if (duplicateNIM > 0) {
      validationError.errors["riwayat_pendidikan/nim"] = "NIM sudah terdaftar";
   }

   const duplicateNIK = await checkDuplicateNIKMahasiswa(
      prisma,
      sanitizeString(body.mahasiswa.nik) ?? "",
      body.riwayat_pendidikan.id_mahasiswa || null,
   );

   if (duplicateNIK > 0) {
      validationError.errors["mahasiswa/nik"] = "NIK sudah digunakan";
   }

   const duplicateNISN = await checkDuplicateNISNMahasiswa(
      prisma,
      sanitizeString(body.mahasiswa.nisn) ?? "",
      body.riwayat_pendidikan.id_mahasiswa || undefined,
   );

   if (duplicateNISN) {
      validationError.errors["mahasiswa/nisn"] = "NISN sudah digunakan";
   }

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   // id_perguruan_tinggi tidak pernah sampai ke backend (tidak ada di schemaBody, di-strip ajv), jangan ditulis agar nilai lama tetap
   const id_perguruan_tinggi_asal = body.riwayat_pendidikan.id_perguruan_tinggi_asal || undefined;
   const id_prodi_asal = body.riwayat_pendidikan.id_prodi_asal || undefined;

   // kurikulum_prodi unik per (id_tahun_kurikulum, id_program_studi)
   const kurikulumProdi = body.riwayat_pendidikan.id_tahun_kurikulum
      ? await getKurikulumProdiRepository(prisma, body.riwayat_pendidikan.id_prodi, body.riwayat_pendidikan.id_tahun_kurikulum)
      : null;

   await prisma.$transaction(async (tx) => {
      await updateRiwayatPendidikanRepository(tx as PrismaClient, params.id_riwayat_pendidikan, {
         id_mahasiswa: body.riwayat_pendidikan.id_mahasiswa,
         nim: sanitizeString(body.riwayat_pendidikan.nim) ?? "",
         id_jalur_pendaftaran: body.riwayat_pendidikan.id_jalur_pendaftaran,
         id_periode_masuk: body.riwayat_pendidikan.id_periode_masuk,
         tanggal_daftar: body.riwayat_pendidikan.tanggal_daftar ? new Date(body.riwayat_pendidikan.tanggal_daftar) : new Date(),
         id_prodi: body.riwayat_pendidikan.id_prodi,
         id_bidang_minat: body.riwayat_pendidikan.id_bidang_minat,
         sks_diakui: body.riwayat_pendidikan.sks_diakui,
         id_perguruan_tinggi_asal,
         id_prodi_asal,
         id_pembiayaan: body.riwayat_pendidikan.id_pembiayaan,
         biaya_masuk: body.riwayat_pendidikan.biaya_masuk,
         id_tahun_kurikulum: body.riwayat_pendidikan.id_tahun_kurikulum,
         id_sistem_kuliah: body.riwayat_pendidikan.id_sistem_kuliah,
         user_modified: username,
         id_jenis_pendaftaran: body.riwayat_pendidikan.id_jenis_pendaftaran,
         id_jalur_masuk: body.riwayat_pendidikan.id_jalur_masuk,
         id_registrasi_mahasiswa: sanitizeString(body.riwayat_pendidikan.id_registrasi_mahasiswa) ?? undefined,
         id_status_mahasiswa: body.riwayat_pendidikan.id_status_mahasiswa,
         id_jenis_keluar: body.riwayat_pendidikan.id_jenis_keluar,
         // id_periode_masuk = tahun + semester (20241), angkatan = tahunnya saja
         angkatan: Number(String(body.riwayat_pendidikan.id_periode_masuk).slice(0, -1)),
         id_perguruan_tinggi: "395e7c45-e1ce-488c-a18c-002b72a84071",
         id_kurikulum_prodi: kurikulumProdi?.id ?? null,
      });

      const id_mahasiswa = body.riwayat_pendidikan.id_mahasiswa ?? "";

      await updateRepository(tx as PrismaClient, id_mahasiswa, {
         nama_mahasiswa: sanitizeString(body.mahasiswa.nama_mahasiswa) ?? "",
         jenis_kelamin: sanitizeString(body.mahasiswa.jenis_kelamin) as Jeniskelamin,
         tempat_lahir: sanitizeString(body.mahasiswa.tempat_lahir) ?? "",
         tanggal_lahir: body.mahasiswa.tanggal_lahir ? new Date(body.mahasiswa.tanggal_lahir) : undefined,
         id_agama: body.mahasiswa.id_agama,
         nik: sanitizeString(body.mahasiswa.nik) ?? "",
         nisn: sanitizeString(body.mahasiswa.nisn) ?? "",
         npwp: sanitizeString(body.mahasiswa.npwp) ?? "",
         id_negara: sanitizeString(body.mahasiswa.id_negara) ?? "",
         jalan: sanitizeString(body.mahasiswa.jalan) ?? "",
         dusun: sanitizeString(body.mahasiswa.dusun) ?? "",
         rt: sanitizeString(body.mahasiswa.rt) ?? "",
         rw: sanitizeString(body.mahasiswa.rw) ?? "",
         kelurahan: sanitizeString(body.mahasiswa.kelurahan) ?? "",
         kode_pos: body.mahasiswa.kode_pos,
         id_wilayah: sanitizeString(body.mahasiswa.id_wilayah) ?? "",
         id_jenis_tinggal: body.mahasiswa.id_jenis_tinggal,
         id_alat_transportasi: body.mahasiswa.id_alat_transportasi,
         telepon: sanitizeString(body.mahasiswa.telepon) ?? "",
         handphone: sanitizeString(body.mahasiswa.handphone) ?? "",
         email: sanitizeString(body.mahasiswa.email) ?? "",
         penerima_kps: sanitizeString(body.mahasiswa.penerima_kps) as IyaTidak,
         nomor_kps: sanitizeString(body.mahasiswa.nomor_kps) ?? "",
         id_kebutuhan_khusus: body.mahasiswa.id_kebutuhan_khusus ?? undefined,
         email_campus: sanitizeString(body.mahasiswa.email_campus) ?? "",
         user_modified: username,
      });

      await updateAyahRepository(tx as PrismaClient, {
         id_mahasiswa: id_mahasiswa,
         nik: sanitizeString(body.ayah.nik) ?? "",
         nama: sanitizeString(body.ayah.nama) ?? "",
         tanggal_lahir: body.ayah.tanggal_lahir ? new Date(body.ayah.tanggal_lahir) : undefined,
         id_pendidikan: body.ayah.id_pendidikan,
         id_pekerjaan: body.ayah.id_pekerjaan,
         id_penghasilan: body.ayah.id_penghasilan,
         id_kebutuhan_khusus: body.ayah.id_kebutuhan_khusus,
      });

      await updateIbuRepository(tx as PrismaClient, {
         id_mahasiswa: id_mahasiswa,
         nik: sanitizeString(body.ibu.nik) ?? "",
         nama: sanitizeString(body.ibu.nama) ?? "",
         tanggal_lahir: body.ibu.tanggal_lahir ? new Date(body.ibu.tanggal_lahir) : undefined,
         id_pendidikan: body.ibu.id_pendidikan,
         id_pekerjaan: body.ibu.id_pekerjaan,
         id_penghasilan: body.ibu.id_penghasilan,
         id_kebutuhan_khusus: body.ibu.id_kebutuhan_khusus,
      });

      await updateWaliRepository(tx as PrismaClient, {
         id_mahasiswa: id_mahasiswa,
         nama: sanitizeString(body.wali.nama) ?? "",
         tanggal_lahir: body.wali.tanggal_lahir ? new Date(body.wali.tanggal_lahir) : undefined,
         id_pendidikan: body.wali.id_pendidikan,
         id_pekerjaan: body.wali.id_pekerjaan,
         id_penghasilan: body.wali.id_penghasilan,
      });
   });

   await forgetByPattern("GET:/portal/mahasiswa*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const cariKecamatanService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const query = (request.query as { query: string })?.query;

   const data = await cariKecamatanRepository(prisma, query.toLowerCase());

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as {
      riwayat_pendidikan: RiwayatPendidikanPayload & {
         id_jalur_pendaftaran: { value: number; label: string };
      };
      mahasiswa: MahasiswaPayload & {
         id_wilayah: string;
         id_negara: string;
      };
      ayah: AyahPayload;
      ibu: IbuPayload;
      wali: WaliPayload;
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx) => {
      const duplicateNIM = await checkDuplicateNIMRiwayatPendidikan(tx as PrismaClient, sanitizeString(body.riwayat_pendidikan.nim) ?? "");

      if (duplicateNIM) {
         validationError.errors["riwayat_pendidikan/nim"] = "NIM sudah terdaftar";
         return;
      }

      const duplicateNIK = await checkDuplicateNIKMahasiswa(tx as PrismaClient, sanitizeString(body.mahasiswa.nik) ?? "", null);

      if (duplicateNIK) {
         validationError.errors["mahasiswa/nik"] = "NIK sudah digunakan";
         return;
      }

      const duplicateNISN = await checkDuplicateNISNMahasiswa(tx as PrismaClient, sanitizeString(body.mahasiswa.nisn) ?? "");

      if (duplicateNISN) {
         validationError.errors["mahasiswa/nisn"] = "NISN sudah digunakan";
         return;
      }

      const rowNPWP = sanitizeString(body.mahasiswa.npwp);

      if (rowNPWP) {
         const duplicateNPWP = await checkDuplicateNPWPMahasiswa(tx as PrismaClient, rowNPWP);

         if (duplicateNPWP) {
            validationError.errors["mahasiswa/npwp"] = "NPWP sudah digunakan";
            return;
         }
      }

      const duplicateEmail = await checkDuplicateEmailMahasiswa(tx as PrismaClient, sanitizeString(body.mahasiswa.email) ?? "");

      if (duplicateEmail) {
         validationError.errors["mahasiswa/email"] = "Email sudah digunakan";
         return;
      }

      const mahasiswa = await createRepository(tx as PrismaClient, {
         nama_mahasiswa: sanitizeString(body.mahasiswa.nama_mahasiswa) ?? "",
         jenis_kelamin: sanitizeString(body.mahasiswa.jenis_kelamin) as Jeniskelamin,
         tempat_lahir: sanitizeString(body.mahasiswa.tempat_lahir) ?? "",
         tanggal_lahir: body.mahasiswa.tanggal_lahir ? new Date(body.mahasiswa.tanggal_lahir) : undefined,
         id_agama: body.mahasiswa.id_agama,
         nik: sanitizeString(body.mahasiswa.nik) ?? "",
         nisn: sanitizeString(body.mahasiswa.nisn) ?? "",
         npwp: rowNPWP ?? undefined,
         id_negara: sanitizeString(body.mahasiswa.id_negara) ?? "",
         jalan: sanitizeString(body.mahasiswa.jalan) ?? "",
         dusun: sanitizeString(body.mahasiswa.dusun) ?? "",
         rt: sanitizeString(body.mahasiswa.rt) ?? "",
         rw: sanitizeString(body.mahasiswa.rw) ?? "",
         kelurahan: sanitizeString(body.mahasiswa.kelurahan) ?? "",
         kode_pos: body.mahasiswa.kode_pos,
         id_wilayah: sanitizeString(body.mahasiswa.id_wilayah) ?? "",
         id_jenis_tinggal: body.mahasiswa.id_jenis_tinggal,
         id_alat_transportasi: body.mahasiswa.id_alat_transportasi,
         telepon: sanitizeString(body.mahasiswa.telepon) ?? "",
         handphone: sanitizeString(body.mahasiswa.handphone) ?? "",
         email: sanitizeString(body.mahasiswa.email) ?? "",
         penerima_kps: sanitizeString(body.mahasiswa.penerima_kps) as IyaTidak,
         nomor_kps: sanitizeString(body.mahasiswa.nomor_kps) ?? "",
         id_kebutuhan_khusus: body.mahasiswa.id_kebutuhan_khusus,
         email_campus: sanitizeString(body.mahasiswa.email_campus) ?? "",
         create_at: DateHelper.now(),
         user_modified: username,
      });

      await createRiwayatPendidikanRepository(tx as PrismaClient, {
         id_mahasiswa: mahasiswa.id,
         nim: sanitizeString(body.riwayat_pendidikan.nim) ?? "",
         id_jalur_pendaftaran: body.riwayat_pendidikan.id_jalur_pendaftaran,
         id_periode_masuk: body.riwayat_pendidikan.id_periode_masuk,
         tanggal_daftar: body.riwayat_pendidikan.tanggal_daftar ?? new Date(),
         id_perguruan_tinggi: sanitizeString(body.riwayat_pendidikan.id_perguruan_tinggi) ?? "",
         id_prodi: body.riwayat_pendidikan.id_prodi,
         id_bidang_minat: body.riwayat_pendidikan.id_bidang_minat,
         sks_diakui: Number(body.riwayat_pendidikan.sks_diakui) ?? 0,
         id_pembiayaan: body.riwayat_pendidikan.id_pembiayaan,
         biaya_masuk: body.riwayat_pendidikan.biaya_masuk,
         id_tahun_kurikulum: body.riwayat_pendidikan.id_tahun_kurikulum,
         id_sistem_kuliah: body.riwayat_pendidikan.id_sistem_kuliah,
         create_at: DateHelper.now(),
         user_modified: username,
         id_jenis_pendaftaran: body.riwayat_pendidikan.id_jenis_pendaftaran,
         id_jalur_masuk: body.riwayat_pendidikan.id_jalur_masuk,
         id_registrasi_mahasiswa: sanitizeString(body.riwayat_pendidikan.id_registrasi_mahasiswa) ?? undefined,
         id_perguruan_tinggi_asal: sanitizeString(body.riwayat_pendidikan.id_perguruan_tinggi_asal) ?? undefined,
         id_prodi_asal: sanitizeString(body.riwayat_pendidikan.id_prodi_asal) ?? undefined,
      });

      await updateAyahRepository(tx as PrismaClient, {
         id_mahasiswa: mahasiswa.id,
         nik: sanitizeString(body.ayah.nik) ?? "",
         nama: sanitizeString(body.ayah.nama) ?? "",
         tanggal_lahir: body.ayah.tanggal_lahir ? new Date(body.ayah.tanggal_lahir) : undefined,
         id_pendidikan: body.ayah.id_pendidikan,
         id_pekerjaan: body.ayah.id_pekerjaan,
         id_penghasilan: body.ayah.id_penghasilan,
         id_kebutuhan_khusus: body.ayah.id_kebutuhan_khusus,
      });

      await updateIbuRepository(tx as PrismaClient, {
         id_mahasiswa: mahasiswa.id,
         nik: sanitizeString(body.ibu.nik) ?? "",
         nama: sanitizeString(body.ibu.nama) ?? "",
         tanggal_lahir: body.ibu.tanggal_lahir ? new Date(body.ibu.tanggal_lahir) : undefined,
         id_pendidikan: body.ibu.id_pendidikan,
         id_pekerjaan: body.ibu.id_pekerjaan,
         id_penghasilan: body.ibu.id_penghasilan,
         id_kebutuhan_khusus: body.ibu.id_kebutuhan_khusus,
      });

      await updateWaliRepository(tx as PrismaClient, {
         id_mahasiswa: mahasiswa.id,
         nama: sanitizeString(body.wali.nama) ?? "",
         tanggal_lahir: body.wali.tanggal_lahir ? new Date(body.wali.tanggal_lahir) : undefined,
         id_pendidikan: body.wali.id_pendidikan,
         id_pekerjaan: body.wali.id_pekerjaan,
         id_penghasilan: body.wali.id_penghasilan,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/portal/mahasiswa*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const getOptionsStatusSemesterService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsStatusSemesterRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createStatusSemesterService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as StatusSemesterPayload;
   const username = request.user?.preferred_username;

   await prisma.$transaction(async (tx) => {
      const jumlahSemesterPrev = await hitungStatusSemesterSebelumnya(tx as PrismaClient, body.id_riwayat_pendidikan);
      const totalSKS = await hitungTotalSKSSemester(tx as PrismaClient, body.id_riwayat_pendidikan);

      const pendek = String(body.id_semester).endsWith("3");

      let semester = jumlahSemesterPrev;
      if (!pendek) {
         semester = jumlahSemesterPrev + 1;
      }

      await createStatusSemesterRepository(
         tx as PrismaClient,
         {
            id_riwayat_pendidikan: body.id_riwayat_pendidikan,
            id_semester: body.id_semester,
            semester,
            id_status_mahasiswa: body.id_status_mahasiswa,
            ips: 0,
            ipk: 0,
            sks_semester: body.sks_semester,
            total_sks: semester === 1 ? body.sks_semester : Number(totalSKS._sum.sks_semester),
            biaya_kuliah_smt: body.biaya_kuliah_smt,
            id_pembiayaan: body.id_pembiayaan,
            create_at: DateHelper.now(),
            user_modified: username,
         } as StatusSemesterPayload,
      );

      await updateStatusRiwayatPendidikanRepository(tx as PrismaClient, body.id_riwayat_pendidikan, body.id_status_mahasiswa);
   });

   await forgetByPattern("GET:/portal/mahasiswa/status-semester*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const updateStatusSemesterService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_status_semster: string };
   const body = request.body as StatusSemesterPayload;
   const username = request.user?.preferred_username;

   const [jumlahSemesterPrev, totalSKS] = await Promise.all([
      hitungStatusSemesterSebelumnya(prisma, body.id_riwayat_pendidikan),
      hitungTotalSKSSemester(prisma, body.id_riwayat_pendidikan),
   ]);

   const semester = jumlahSemesterPrev + 1;

   await updateStatusSemesterRepository(prisma, params.id_status_semster, {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      id_semester: body.id_semester,
      semester,
      id_status_mahasiswa: body.id_status_mahasiswa,
      ips: 0,
      ipk: 0,
      sks_semester: body.sks_semester,
      total_sks: semester === 1 ? body.sks_semester : Number(totalSKS._sum.sks_semester),
      biaya_kuliah_smt: body.biaya_kuliah_smt,
      id_pembiayaan: body.id_pembiayaan,
      user_modified: username,
   });

   await forgetByPattern("GET:/portal/mahasiswa/status-semester*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const getStatusSemesterService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: () => getStatusSemesterRepository(prisma, query.id_riwayat_pendidikan),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const deleteStatusSemesterService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const query = request.query as { id_riwayat_pendidikan: string };

   await prisma.$transaction(async (tx) => {
      await deleteStatusSemesterDelete(tx as PrismaClient, params.id);

      await restoreRiwayatPendidikanStatusMahasiswaRepository(tx as PrismaClient, query.id_riwayat_pendidikan);
   });

   await forgetByPattern("GET:/portal/mahasiswa/status-semester*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

interface KurikulumMahasiswaRow {
   kode_mk_tempuh: string | null;
   nama_mk_tempuh: string | null;
   sks_mk_tempuh: Prisma.Decimal | null;
   sem_mk_tempuh: Prisma.Decimal | null;
   grade_mk_tempuh: string | null;
   is_lulus: string | null;
   keterangan: string | null;
   kode_mk_kurikulum: string;
   nama_mk_kurikulum: string;
   sks_mk_kurikulum: Prisma.Decimal | "";
   status_mk_kurikulum: string;
   semester: Prisma.Decimal;
}

export const getKurikulumMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_program_studi: string; id_tahun_kurikulum: string; id_riwayat_pendidikan: string };

   const filter = {
      id_program_studi: query.id_program_studi,
      id_tahun_kurikulum: query.id_tahun_kurikulum,
      id_riwayat_pendidikan: query.id_riwayat_pendidikan,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const results = await getKurikulumMahasiswaRepository(prisma, filter);

         return results
            .flatMap((item): KurikulumMahasiswaRow[] => {
               /**
                * Semua KRS detail dari seluruh kelas kuliah.
                *
                * Digabung karena satu mata kuliah bisa diulang
                * sehingga memiliki beberapa krs_detail.
                */
               const krsDetails = item.kelas_kuliah.flatMap((kelas) => kelas.krs_detail);

               /**
                * Gabungkan semua sumber nilai:
                *
                * KRS        -> asal_nilai = KRS
                * Konversi   -> asal_nilai = KONVERSI
                */
               const rows = [
                  ...krsDetails.map((krsDetail) => {
                     const kelas = item.kelas_kuliah.find((kelas) => kelas.krs_detail.some((detail) => detail.id === krsDetail.id));

                     return {
                        type: "KRS" as const,
                        krsDetail,
                        kelas,
                     };
                  }),

                  ...item.matakuliah_konversi.map((konversi) => ({
                     type: "KONVERSI" as const,
                     konversi,
                     kelas: undefined,
                  })),
               ];

               /**
                * Tidak ada KRS dan tidak ada konversi.
                * Tetap tampilkan 1 row untuk mata kuliah kurikulum.
                */
               if (rows.length === 0) {
                  return [
                     {
                        kode_mk_tempuh: null,
                        nama_mk_tempuh: null,
                        sks_mk_tempuh: null,
                        sem_mk_tempuh: null,
                        grade_mk_tempuh: null,
                        is_lulus: null,
                        keterangan: null,

                        kode_mk_kurikulum: item.matakuliah.kode,
                        nama_mk_kurikulum: item.matakuliah.nama,
                        sks_mk_kurikulum: item.matakuliah.sks,
                        status_mk_kurikulum: item.status,
                        semester: item.semester,
                     },
                  ];
               }

               return rows.map((row, index) => {
                  /**
                   * =========================
                   * KRS
                   * =========================
                   */
                  if (row.type === "KRS") {
                     const { krsDetail, kelas } = row;

                     if (!kelas) {
                        return {
                           kode_mk_tempuh: null,
                           nama_mk_tempuh: null,
                           sks_mk_tempuh: null,
                           sem_mk_tempuh: null,
                           grade_mk_tempuh: null,
                           is_lulus: null,
                           keterangan: "KRS",

                           kode_mk_kurikulum: index === 0 ? item.matakuliah.kode : "",
                           nama_mk_kurikulum: index === 0 ? item.matakuliah.nama : "",
                           sks_mk_kurikulum: index === 0 ? item.matakuliah.sks : "",
                           status_mk_kurikulum: index === 0 ? item.status : "",
                           semester: item.semester,
                        };
                     }

                     const { matakuliah } = kelas;

                     return {
                        kode_mk_tempuh: matakuliah.kode,
                        nama_mk_tempuh: matakuliah.nama,
                        sks_mk_tempuh: matakuliah.sks,
                        sem_mk_tempuh: krsDetail.krs.status_semester.semester,
                        grade_mk_tempuh: krsDetail.nilai_huruf,
                        is_lulus: krsDetail.is_lulus,
                        keterangan: "KRS",

                        kode_mk_kurikulum: index === 0 ? item.matakuliah.kode : "",
                        nama_mk_kurikulum: index === 0 ? item.matakuliah.nama : "",
                        sks_mk_kurikulum: index === 0 ? item.matakuliah.sks : "",
                        status_mk_kurikulum: index === 0 ? item.status : "",
                        semester: item.semester,
                     };
                  }

                  /**
                   * =========================
                   * KONVERSI
                   * =========================
                   */
                  const { konversi } = row;

                  const matakuliah = konversi.matakuliah_kurikulum.matakuliah;

                  return {
                     kode_mk_tempuh: matakuliah.kode,
                     nama_mk_tempuh: matakuliah.nama,
                     sks_mk_tempuh: matakuliah.sks,
                     sem_mk_tempuh: konversi.matakuliah_kurikulum.semester,
                     grade_mk_tempuh: konversi.nilai_huruf,
                     is_lulus: "LULUS",
                     keterangan: "Pindahan",

                     kode_mk_kurikulum: index === 0 ? item.matakuliah.kode : "",
                     nama_mk_kurikulum: index === 0 ? item.matakuliah.nama : "",
                     sks_mk_kurikulum: index === 0 ? item.matakuliah.sks : "",
                     status_mk_kurikulum: index === 0 ? item.status : "",
                     semester: item.semester,
                  };
               });
            })
            .sort((a, b) => Number(a.semester) - Number(b.semester));
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

function getTimeMs(value: unknown): number {
   if (!value) return NaN;

   if (typeof value === "object" && value !== null && "waktu" in value) {
      value = (value as { waktu: unknown }).waktu;
   }

   const time = dayjs.utc(value as string | Date);

   if (!time.isValid()) {
      return NaN;
   }

   return time.hour() * 3600000 + time.minute() * 60000 + time.second() * 1000 + time.millisecond();
}

function isJadwalBentrok(
   jadwalA: { tanggal: Date | string; jam_mulai?: unknown; jam_selesai?: unknown },
   jadwalB: { tanggal: Date | string; jam_mulai?: unknown; jam_selesai?: unknown },
): boolean {
   if (!jadwalA.jam_mulai || !jadwalA.jam_selesai || !jadwalB.jam_mulai || !jadwalB.jam_selesai) return false;

   const tanggalA = new Date(jadwalA.tanggal);
   const tanggalB = new Date(jadwalB.tanggal);
   const dayA = tanggalA.getUTCDay();
   const dayB = tanggalB.getUTCDay();
   if (dayA !== dayB) return false;

   const startA = getTimeMs(jadwalA.jam_mulai);
   const endA = getTimeMs(jadwalA.jam_selesai);
   const startB = getTimeMs(jadwalB.jam_mulai);
   const endB = getTimeMs(jadwalB.jam_selesai);

   return startA < endB && endA > startB;
}

const PESAN_STATUS_KRS_BERUBAH = "Status KRS baru saja berubah. Muat ulang halaman lalu coba lagi.";

/** Kelas di KRS berubah: portal, daftar kelas kuliah (jumlah peserta), dan halaman KRS mahasiswa ikut disegarkan. */
const segarkanCachePengisianKRS = async (nim: string) => {
   await Promise.all([
      forgetByPattern("GET:/portal/mahasiswa*"),
      forgetByPattern("GET:/perkuliahan/kelas/kelas-kuliah*"),
      segarkanCacheKrsMahasiswa(nim),
   ]);
};

export const getDaftarPengisianKRSService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as {
      id_riwayat_pendidikan: string;
      id_program_studi: string;
      id_tahun_kurikulum: string;
      id_sistem_kuliah: string;
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const periodeAktif = await getPeriodeAktifRepository(prisma);
         const id_periode = Number(periodeAktif?.id_periode ?? 0);

         const params = {
            id_riwayat_pendidikan: query.id_riwayat_pendidikan,
            id_program_studi: query.id_program_studi,
            id_tahun_kurikulum: query.id_tahun_kurikulum,
            id_periode,
            id_sistem_kuliah: query.id_sistem_kuliah,
         };

         const [statusSemester, daftarKelas] = await Promise.all([
            getStatusSemesterMahasiswaRepository(prisma, params),
            getDaftarKelasRepository(prisma, params),
         ]);

         return { status_semester: statusSemester, daftar_kelas: daftarKelas };
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitPengisianKRSService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as {
      id_riwayat_pendidikan: string;
      krs_detail: Array<KrsDetailPayload & { checked: boolean }>;
   };
   const username = request.user?.preferred_username;

   const IDKelasKuliah: string[] = [...new Set(body.krs_detail.filter((e) => e.checked === true).map((item) => item.id_kelas_kuliah))];

   if (IDKelasKuliah.length !== body.krs_detail.filter((e) => e.checked === true).length) {
      return reply.status(400).send({
         success: false,
         message: "Terdapat duplikasi kelas kuliah dalam pilihan.",
      });
   }

   // 1. Validasi periode akademik aktif
   const periodeAktif = await getPeriodeAktifRepository(prisma);
   if (!periodeAktif) {
      return reply.status(400).send({
         success: false,
         message: "Periode akademik tidak aktif.",
      });
   }

   // 2. Validasi status mahasiswa
   const statusSemester = await getMahasiswaStatusSemester(prisma, body.id_riwayat_pendidikan, Number(periodeAktif?.id_periode));
   if (!statusSemester) {
      return reply.status(400).send({
         success: false,
         message: "Status semester mahasiswa tidak ditemukan.",
      });
   }

   const krsTersimpan = await getKRSPeriodeRepository(prisma, body.id_riwayat_pendidikan, Number(periodeAktif.id_periode));
   const alasan = krsTersimpan ? alasanKelasTidakBisaDiubah({ status: krsTersimpan.status, periode_aktif: true }) : null;

   if (alasan) {
      return reply.status(409).send({
         success: false,
         message: alasan,
      });
   }

   const kelasTersimpan = krsTersimpan?.krs_detail ?? [];

   // 3. Validasi kelas kuliah
   const kelasKuliah = await getDetailKelasKuliahRepository(prisma, IDKelasKuliah);

   if (kelasKuliah.length !== IDKelasKuliah.length) {
      return reply.status(400).send({
         success: false,
         message: "Beberapa kelas kuliah tidak ditemukan.",
      });
   }

   // 4. Validasi program studi (kesesuaian sebaran kelas)
   const prodiMahasiswa = await getProdiMahasiswa(prisma, body.id_riwayat_pendidikan);
   if (prodiMahasiswa === null) {
      return reply.status(400).send({
         success: false,
         message: "Data mahasiswa tidak ditemukan.",
      });
   }

   const kelasTidakSesuai = kelasKuliah.some(
      (k) =>
         Number(k.id_periode) !== Number(periodeAktif.id_periode) ||
         k.id_tahun_kurikulum !== prodiMahasiswa.id_tahun_kurikulum ||
         (prodiMahasiswa.id_sistem_kuliah !== null && k.id_sistem_kuliah !== prodiMahasiswa.id_sistem_kuliah) ||
         !k.sebaran_kelas.some((s) => s.id_program_studi === prodiMahasiswa.id_prodi),
   );
   if (kelasTidakSesuai) {
      return reply.status(400).send({
         success: false,
         message: "Beberapa kelas tidak sesuai dengan data akademik mahasiswa.",
      });
   }

   // 5. Validasi kapasitas kelas
   const kelasPenuh = kelasKuliah.filter((item) => Number(item.terisi ?? 0) >= Number(item.kapasitas));
   if (kelasPenuh.length > 0) {
      return reply.status(400).send({
         success: false,
         message: `Kelas ${kelasPenuh.map((k) => k.matakuliah.nama).join(", ")} sudah penuh.`,
      });
   }

   // 6. Validasi kelas yang sudah terdaftar
   if (kelasTersimpan.some((item) => IDKelasKuliah.includes(item.id_kelas_kuliah))) {
      return reply.status(400).send({
         success: false,
         message: "Beberapa kelas sudah terdaftar pada KRS sebelumnya.",
      });
   }

   // 7. Validasi mata kuliah ganda, antar pilihan maupun dengan KRS tersimpan
   const matakuliahTersimpan = kelasTersimpan.map((item) => item.kelas_kuliah.matakuliah.id);
   const matakuliahIds = kelasKuliah.map((k) => k.matakuliah.id);
   const matakuliahGanda = kelasKuliah.filter(
      (k, index) => matakuliahTersimpan.includes(k.matakuliah.id) || matakuliahIds.indexOf(k.matakuliah.id) !== index,
   );
   if (matakuliahGanda.length > 0) {
      return reply.status(400).send({
         success: false,
         message: `Mata kuliah ${matakuliahGanda.map((k) => k.matakuliah.nama).join(", ")} diambil lebih dari sekali.`,
      });
   }

   // 8. Validasi bentrok jadwal
   const enrolledJadwal = await getEnrolledKelasKuliahJadwalRepository(prisma, {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      id_periode: Number(periodeAktif?.id_periode),
   });

   // Bentrok baru vs existing
   for (const k of kelasKuliah) {
      for (const jadwal of k.kelas_kuliah_jadwal) {
         if (!jadwal?.tanggal) continue;
         const bentrok = enrolledJadwal.some((enrolled) => isJadwalBentrok(jadwal, enrolled));
         if (bentrok) {
            return reply.status(400).send({
               success: false,
               message: `Jadwal ${k.matakuliah.nama} bentrok dengan kelas yang sudah diambil.`,
            });
         }
      }
   }

   // Bentrok antar sesama baru
   for (let i = 0; i < kelasKuliah.length; i++) {
      for (let j = i + 1; j < kelasKuliah.length; j++) {
         for (const jadwalA of kelasKuliah[i].kelas_kuliah_jadwal) {
            if (!jadwalA?.tanggal) continue;
            for (const jadwalB of kelasKuliah[j].kelas_kuliah_jadwal) {
               if (!jadwalB?.tanggal) continue;
               if (isJadwalBentrok(jadwalA, jadwalB)) {
                  return reply.status(400).send({
                     success: false,
                     message: `Jadwal ${kelasKuliah[i].matakuliah.nama} bentrok dengan ${kelasKuliah[j].matakuliah.nama}.`,
                     jadwal: {
                        jadwalA,
                        jadwalB,
                     },
                  });
               }
            }
         }
      }
   }

   // 9. Validasi SKS: yang sudah tersimpan ikut dihitung
   const sksSemester = Number(statusSemester.sks_semester ?? 0);
   const sksTersimpan = kelasTersimpan.reduce((total, item) => total + Number(item.kelas_kuliah.matakuliah.sks), 0);
   const sksYangDipilih = kelasKuliah.reduce((total, item) => total + Number(item.matakuliah.sks), 0);
   const totalSKS = sksTersimpan + sksYangDipilih;

   if (totalSKS > sksSemester) {
      return reply.status(400).send({
         success: false,
         message: `Total SKS (${sksTersimpan} tersimpan + ${sksYangDipilih} baru = ${totalSKS}) melebihi batas ${sksSemester} SKS.`,
      });
   }

   // 10. Simpan KRS
   try {
      await prisma.$transaction(async (tx) => {
         await isiKursiKelasRepository(tx, IDKelasKuliah);

         const krs = await syncKRSRepository(tx as PrismaClient, {
            id_riwayat_pendidikan: body.id_riwayat_pendidikan,
            id_periode: Number(periodeAktif.id_periode),
            user_modified: username,
         });

         // Cegah KRS yang diajukan mahasiswa pada saat bersamaan ikut berubah.
         if (krs.status !== "DRAFT") {
            throw new KRSTidakDapatDiubahError();
         }

         const payloadKRSDetail = IDKelasKuliah.map((id_kelas_kuliah) => ({
            id_krs: krs.id,
            id_kelas_kuliah,
            status: status_krs.DRAFT,
            user_modified: username,
         }));

         await syncKRSDetailRepository(tx as PrismaClient, payloadKRSDetail);
      });
   } catch (error) {
      if (error instanceof KapasitasKelasTerpenuhiError) {
         return reply.status(400).send({
            success: false,
            message: "Kapasitas kelas sudah penuh. Silakan pilih kelas lain.",
         });
      }

      if (error instanceof KRSTidakDapatDiubahError) {
         return reply.status(409).send({
            success: false,
            message: PESAN_STATUS_KRS_BERUBAH,
         });
      }

      throw error;
   }

   await segarkanCachePengisianKRS(prodiMahasiswa.nim);

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
      data: { kelas_kuliah: kelasKuliah, sks_semester: statusSemester?.sks_semester },
   });
};

export const submitAjukanKRSService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_krs: string };

   const krs = await getKRSUntukDiajukanRepository(prisma, params.id_krs);

   if (!krs) {
      return reply.status(404).send({
         success: false,
         message: "Data tidak ditemukan",
      });
   }

   const alasan = alasanTidakBisaDiajukan({
      status: krs.status,
      periode_aktif: krs.periode.status === "AKTIF",
      id_status_mahasiswa: krs.status_semester.id_status_mahasiswa,
      jumlah_kelas: krs._count.krs_detail,
   });

   if (alasan) {
      return reply.status(409).send({
         success: false,
         message: alasan,
      });
   }

   const updated = await submitAjukanKRSRepository(prisma, {
      id_krs: params.id_krs,
      username: request.user?.preferred_username,
   });

   if (updated === 0) {
      return reply.status(409).send({
         success: false,
         message: PESAN_STATUS_KRS_BERUBAH,
      });
   }

   await Promise.all([forgetByPattern("GET:/portal/mahasiswa*"), segarkanCacheKrsMahasiswa(krs.riwayat_pendidikan.nim)]);

   return reply.send({
      success: true,
      message: "Pengajuan KRS berhasil dilakukan.",
   });
};

export const deleteKRSDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_krs_detail: string };

   const krsDetail = await getKRSDetailUntukDihapusRepository(prisma, params.id_krs_detail);

   if (!krsDetail) {
      return reply.status(404).send({
         success: false,
         message: "Data tidak ditemukan",
      });
   }

   const alasan = alasanKelasTidakBisaDiubah({
      status: krsDetail.krs.status,
      periode_aktif: krsDetail.krs.periode.status === "AKTIF",
   });

   if (alasan) {
      return reply.status(409).send({
         success: false,
         message: alasan,
      });
   }

   try {
      await deleteKRSDetailRepository(prisma, {
         id_krs_detail: params.id_krs_detail,
         id_krs: krsDetail.id_krs,
         id_kelas_kuliah: krsDetail.id_kelas_kuliah,
         username: request.user?.preferred_username,
      });
   } catch (error) {
      if (error instanceof KRSTidakDapatDiubahError) {
         return reply.status(409).send({
            success: false,
            message: PESAN_STATUS_KRS_BERUBAH,
         });
      }

      throw error;
   }

   await segarkanCachePengisianKRS(krsDetail.krs.riwayat_pendidikan.nim);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getKartuRencanaStudiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getKartuRencanaStudiRepository(prisma, query.id_riwayat_pendidikan),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getFeederMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;

   try {
      let offset = Math.max((readSyncState().lastPage["feeder-mahasiswa"] ?? 1) - 1, 1);
      const limit = 100;
      let totalFetched = 0;
      let totalValid = 0;
      let totalSucceeded = 0;
      let totalFailed = 0;

      let hasMore = true;

      const [
         daftarProdi,
         daftarTahunAjaran,
         daftarJalurPendaftaran,
         daftarJenisPendaftaran,
         daftarJalurMasuk,
         daftarPembiayaan,
         daftarSistemKuliah,
         daftarPeriode,
      ] = await Promise.all([
         getProgramStudiRepository(prisma),
         getTahunAjaranRepository(prisma),
         getJalurPendaftaranRepository(prisma),
         getJenisPendaftaranRepository(prisma),
         getJalurMasukRepository(prisma),
         getPembiayaanRepository(prisma),
         getSistemKuliahRepository(prisma),
         getPeriodeRepository(prisma),
      ]);

      const programStudi = Object.fromEntries(daftarProdi.map((item) => [item.id_prodi_feeder, item.id]));

      const tahunAjaran = Object.fromEntries(daftarTahunAjaran.map((item) => [item.tahun, item.id]));

      const jalurPendaftaran = Object.fromEntries(
         daftarJalurPendaftaran.map((item) => [`${item.id_jalur_masuk}_${item.id_jenis_pendaftaran}`, item.id]),
      );

      const validJenisPendaftaranIds = new Set(daftarJenisPendaftaran.map((item) => item.id));
      const validJalurMasukIds = new Set(daftarJalurMasuk.map((item) => item.id));
      const validPembiayaanIds = new Set(daftarPembiayaan.map((item) => item.id));
      const validSistemKuliahIds = new Set(daftarSistemKuliah.map((item) => item.id));
      const validPeriodeIds = new Set(daftarPeriode.map((item) => Number(item.id_periode)));

      while (hasMore) {
         const data = await feederRequest<Record<string, string>[]>({
            act: "GetBiodataMahasiswa",
            order: "id_mahasiswa asc",
            pagination: { limit, offset },
         });

         if (data.length === 0) break;

         const payloadMahasiswa = data
            .map((item) => {
               const tanggalLahir = item.tanggal_lahir ? parseFeederDate(item.tanggal_lahir) : null;

               return {
                  nama_mahasiswa: sanitizeString(item.nama_mahasiswa) ?? "",
                  jenis_kelamin: sanitizeString(item.jenis_kelamin) as Jeniskelamin,
                  tempat_lahir: sanitizeString(item.tempat_lahir) ?? "",
                  tanggal_lahir: tanggalLahir,
                  id_agama: Number(item.id_agama),
                  nik: sanitizeString(item.nik)?.slice(0, 16) || `NIK_${item.id_mahasiswa}`.slice(0, 16),
                  nisn: sanitizeString(item.nisn)?.slice(0, 10) || `NISN_${item.id_mahasiswa}`.slice(0, 10),
                  npwp: undefined,
                  id_negara: sanitizeString(item.id_negara) ?? "",
                  jalan: sanitizeString(item.jalan)?.slice(0, 80) ?? "",
                  dusun: sanitizeString(item.dusun)?.slice(0, 60) ?? "",
                  rt: sanitizeString(item.rt)?.slice(0, 2) ?? "",
                  rw: sanitizeString(item.rw)?.slice(0, 2) ?? "",
                  kelurahan: sanitizeString(item.kelurahan)?.slice(0, 60) ?? "",
                  kode_pos: Number(item.kode_pos) || undefined,
                  id_wilayah: sanitizeString(item.id_wilayah)?.slice(0, 8) ?? "",
                  id_jenis_tinggal: Number(item.id_jenis_tinggal) || undefined,
                  id_alat_transportasi: Number(item.id_alat_transportasi) || undefined,
                  telepon: sanitizeString(item.telepon)?.slice(0, 20) ?? "",
                  handphone: sanitizeString(item.handphone)?.slice(0, 20) ?? "",
                  email: sanitizeString(item.email)?.slice(0, 60) || `EMAIL_${item.id_mahasiswa}@placeholder.com`.slice(0, 60),
                  penerima_kps: sanitizeString(item.penerima_kps === "1" ? "IYA" : "TIDAK") as IyaTidak,
                  nomor_kps: sanitizeString(item.nomor_kps) ?? "",
                  id_kebutuhan_khusus: Number(item.id_kebutuhan_khusus_mahasiswa) || undefined,
                  id_mahasiswa: sanitizeString(item.id_mahasiswa) ?? "",
                  user_modified: username,
               };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null) as MahasiswaPayload[];

         const { idMap } = await handleDownloadMahasiswaRepository(prisma, payloadMahasiswa);

         const payloadAyah = data
            .map((item) => {
               const tanggalLahir = item.tanggal_lahir_ayah ? parseFeederDate(item.tanggal_lahir_ayah) : null;
               const idMahasiswa = idMap.get(sanitizeString(item.id_mahasiswa) ?? "");
               if (!idMahasiswa) return null;

               return {
                  id_mahasiswa: idMahasiswa,
                  nik: sanitizeString(item.nik_ayah) ?? "",
                  nama: sanitizeString(item.nama_ayah) ?? "",
                  tanggal_lahir: tanggalLahir ?? undefined,
                  id_pendidikan: Number(item.id_pendidikan_ayah) || undefined,
                  id_pekerjaan: Number(item.id_pekerjaan_ayah) || undefined,
                  id_penghasilan: Number(item.id_penghasilan_ayah) || undefined,
                  id_kebutuhan_khusus: Number(item.id_kebutuhan_khusus_ayah) || undefined,
               };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);

         if (payloadAyah.length > 0) {
            await handleDownloadAyahRepository(prisma, payloadAyah);
         }

         const payloadIbu = data
            .map((item) => {
               const tanggalLahir = item.tanggal_lahir_ibu ? parseFeederDate(item.tanggal_lahir_ibu) : null;
               const idMahasiswa = idMap.get(sanitizeString(item.id_mahasiswa) ?? "");
               if (!idMahasiswa) return null;

               return {
                  id_mahasiswa: idMahasiswa,
                  nik: sanitizeString(item.nik_ibu) ?? "",
                  nama: sanitizeString(item.nama_ibu) ?? "",
                  tanggal_lahir: tanggalLahir ?? undefined,
                  id_pendidikan: Number(item.id_pendidikan_ibu) || undefined,
                  id_pekerjaan: Number(item.id_pekerjaan_ibu) || undefined,
                  id_penghasilan: Number(item.id_penghasilan_ibu) || undefined,
                  id_kebutuhan_khusus: Number(item.id_kebutuhan_khusus_ibu) || undefined,
               };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);

         if (payloadIbu.length > 0) {
            await handleDownloadIbuRepository(prisma, payloadIbu);
         }

         const payloadWali = data
            .map((item) => {
               const tanggalLahir = item.tanggal_lahir_wali ? parseFeederDate(item.tanggal_lahir_wali) : null;
               const idMahasiswa = idMap.get(sanitizeString(item.id_mahasiswa) ?? "");
               if (!idMahasiswa) return null;

               return {
                  id_mahasiswa: idMahasiswa,
                  nama: sanitizeString(item.nama_wali) ?? "",
                  tanggal_lahir: tanggalLahir ?? undefined,
                  id_pendidikan: Number(item.id_pendidikan_wali) || undefined,
                  id_pekerjaan: Number(item.id_pekerjaan_wali) || undefined,
                  id_penghasilan: Number(item.id_penghasilan_wali) || undefined,
               };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);

         if (payloadWali.length > 0) {
            await handleDownloadWaliRepository(prisma, payloadWali);
         }

         const UUIDMahasiswa = data.map((item) => item.id_mahasiswa);

         if (UUIDMahasiswa.length > 0) {
            const dataRiwayatPendidikan = await feederRequest<Record<string, string>[]>({
               act: "GetListRiwayatPendidikanMahasiswa",
               order: "nim asc",
               filter: `id_mahasiswa in (${UUIDMahasiswa.map((id) => `'${id}'`).join(",")})`,
            });

            const payloadRiwayatPendidikan = dataRiwayatPendidikan.flatMap((item) => {
               const idProdi = programStudi[item.id_prodi] || null;
               if (!idProdi) return [];
               if (!item.nim) return [];

               const idMahasiswa = idMap.get(sanitizeString(item.id_mahasiswa) ?? "");
               if (!idMahasiswa) return [];

               const feederJenisDaftar = Number(item.id_jenis_daftar) || 0;
               const idJenisPendaftaran =
                  feederJenisDaftar && validJenisPendaftaranIds.has(feederJenisDaftar) ? feederJenisDaftar : undefined;

               const feederJalurDaftar = Number(item.id_jalur_daftar) || 0;
               const idJalurMasuk = feederJalurDaftar && validJalurMasukIds.has(feederJalurDaftar) ? feederJalurDaftar : null;

               const feederPembiayaan = Number(item.id_pembiayaan) || 0;
               const idPembiayaan = feederPembiayaan && validPembiayaanIds.has(feederPembiayaan) ? feederPembiayaan : null;

               const feederSistemKuliah = ID_SISTEM_KULIAH_REGULER;
               const idSistemKuliah = validSistemKuliahIds.has(feederSistemKuliah) ? feederSistemKuliah : null;

               const feederPeriodeMasuk = Number(item.id_periode_masuk) || 0;
               const idPeriodeMasuk = feederPeriodeMasuk && validPeriodeIds.has(feederPeriodeMasuk) ? feederPeriodeMasuk : 0;

               return [
                  {
                     id_mahasiswa: idMahasiswa,
                     nim: sanitizeString(item.nim)!,
                     id_jalur_pendaftaran: jalurPendaftaran[`${item.id_jalur_daftar}_${item.id_jenis_daftar}`] ?? null,
                     id_periode_masuk: idPeriodeMasuk,
                     tanggal_daftar: item.tanggal_daftar ? parseFeederDate(item.tanggal_daftar) : new Date(),
                     id_perguruan_tinggi: sanitizeString(item.id_perguruan_tinggi) || "",
                     id_prodi: idProdi,
                     sks_diakui: Number(item.sks_diakui) || 0,
                     id_perguruan_tinggi_asal: sanitizeString(item.id_perguruan_tinggi_asal) || null,
                     id_prodi_asal: sanitizeString(item.id_prodi_asal) || null,
                     id_pembiayaan: idPembiayaan,
                     biaya_masuk: Number(item.biaya_masuk) || 0,
                     id_tahun_kurikulum: tahunAjaran[Number(item.id_periode_masuk.slice(0, -1))] ?? null,
                     id_sistem_kuliah: idSistemKuliah,
                     user_modified: username,
                     id_jenis_pendaftaran: idJenisPendaftaran,
                     id_jalur_masuk: idJalurMasuk,
                  },
               ];
            });

            if (payloadRiwayatPendidikan.length > 0) {
               await handleDownloadRiwayatPendidikanRepository(prisma, payloadRiwayatPendidikan as RiwayatPendidikanPayload[]);
            }
         }

         totalFetched += data.length;
         totalValid += payloadMahasiswa.length;

         if (data.length < limit) break;
         offset += limit;

         writeSyncState("feeder-mahasiswa", offset);

         await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      writeSyncState("feeder-mahasiswa", 0);

      return reply.send({
         success: true,
         message: "Data berhasil di download dari Feeder",
         data: {
            fetched: totalFetched,
            valid: totalValid,
            succeeded: totalSucceeded,
            failed: totalFailed,
         },
      });
   } catch (error) {
      console.error("Error downloading mahasiswa from feeder:", error);
      return reply.status(502).send({
         success: false,
         message: "Gagal mengambil data dari Feeder PDDikti",
      });
   }
};

export const getOptionsSidebarFilterService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: () => getOptionsSidebarFilterRepository(prisma, request.cakupanProdi),
   });

   return reply.send({
      success: true,
      data,
   });
};

interface KemajuanBelajar {
   id_riwayat_pendidikan: string;
   id_program_studi: string;
   id_tahun_kurikulum: string;
}

export const getKemajuanBelajarService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as KemajuanBelajar;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const [program_studi, status_semester, total_sks_kurikulum, sks_tempuh, perbandingan_nilai] = await Promise.all([
            getTingkatPendidikanMahasiswaRepository(prisma, query),
            getGrafikSKSDiambilMahasiswaRepository(prisma, query),
            hitungTotalSKSKurikulumMahasiswaRepository(prisma, query),
            hitungSKSTempuhMahasiswaRepository(prisma, query),
            hitungPerbandinganNilaiRepository(prisma, query),
         ]);

         return { program_studi, status_semester, total_sks_kurikulum, sks_tempuh, perbandingan_nilai };
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getKartuHasilStudiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getKartuHasilStudiRepository(prisma, query.id_riwayat_pendidikan),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getTranskripService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string };

   const params = {
      id_riwayat_pendidikan: query.id_riwayat_pendidikan,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getTranskripRepository(prisma, params),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getTranskripOBEService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_program_studi: string; id_tahun_kurikulum: string; id_riwayat_pendidikan: string };

   const filter = {
      id_program_studi: query.id_program_studi,
      id_tahun_kurikulum: query.id_tahun_kurikulum,
      id_riwayat_pendidikan: query.id_riwayat_pendidikan,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getTranskripOBERepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getNilaiKuliahService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string; id_program_studi: string };

   const filter = {
      id_program_studi: query.id_program_studi,
      id_riwayat_pendidikan: query.id_riwayat_pendidikan,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getNilaiKuliahRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailStatusSemesterService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_status_semster: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailStatusSemesterRepository(prisma, params.id_status_semster),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getFinalisasiMKService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as {
      id_riwayat_pendidikan: string;
      id_program_studi: string;
      id_tahun_kurikulum: string;
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const [results, matakuliahKonversi] = await Promise.all([
            getFinalisasiMKRepository(prisma, query),
            getDaftarMatakuliahKonversiRepository(prisma, query.id_riwayat_pendidikan),
         ]);

         const krsDetail = results
            .map((kd) => {
               const { kelas_kuliah, ...valueKrsDetail } = kd;
               const { matakuliah, ...valueKelasKuliah } = kelas_kuliah;
               const { matakuliah_kurikulum, ...valueMatakuliah } = matakuliah;

               const semester = matakuliah_kurikulum.length > 0 ? matakuliah_kurikulum[0].semester : "";
               const status = matakuliah_kurikulum.length > 0 ? matakuliah_kurikulum[0].status : "";

               return {
                  ...valueKrsDetail,
                  kelas_kuliah: {
                     ...valueKelasKuliah,
                     matakuliah: {
                        ...valueMatakuliah,
                        status,
                        semester,
                     },
                  },
               };
            })
            .sort((a, b) => Number(a.kelas_kuliah.matakuliah.semester || 0) - Number(b.kelas_kuliah.matakuliah.semester || 0));

         return { krs_detail: krsDetail, matakuliah_konversi: matakuliahKonversi };
      },
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitFinalisasiMKService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as {
      finalisasi_mk: {
         krs_detail: { id: string; transkrip: IyaTidak }[];
         matakuliah_konversi: { id: string; transkrip: IyaTidak }[];
      };
   };

   const payloadKRSDetail =
      body.finalisasi_mk.krs_detail.map((item) => ({
         id: item.id,
         transkrip: item.transkrip as IyaTidak,
         user_modified: String(username),
      })) ?? [];

   await submitFinalisasiMKRepository(prisma, payloadKRSDetail);

   const payloadMatakuliahKonversi =
      body.finalisasi_mk.matakuliah_konversi.map((item) => ({
         id: item.id,
         transkrip: item.transkrip as IyaTidak,
         user_modified: String(username),
      })) ?? [];

   if (payloadMatakuliahKonversi.length > 0) {
      await submitFinalisasiMKMatakuliahKonversiRepository(prisma, payloadMatakuliahKonversi);
   }

   await forgetByPattern("GET:/portal/mahasiswa*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const getDaftarMatakuliahKonversiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDaftarMatakuliahKonversiRepository(prisma, query.id_riwayat_pendidikan),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const hitungUlangService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_riwayat_pendidikan: string };
   const body = request.body as { jenis: "status-semester" };

   if (body.jenis === "status-semester") {
      const prepareData = await getPrepareDataHitungUlangStatusSemesterRepository(prisma, params.id_riwayat_pendidikan);

      const payloadStatusSemester: StatusSemesterPayload[] = [];

      const totalSksMap = new Map<string, number>();
      const totalSksLulusMap = new Map<string, number>();
      const totalSksPakaiMap = new Map<string, number>();

      // Map untuk bobot kumulatif
      const totalBobotLulusMap = new Map<string, number>();
      const totalBobotMap = new Map<string, number>();

      for (const item of prepareData) {
         const idRiwayatPendidikan = item.id_riwayat_pendidikan;

         // ============================================================
         // PERHITUNGAN SEMESTER BERJALAN
         // ============================================================

         const sksLulusSemester =
            item.krs?.krs_detail
               .filter((detail) => detail.is_lulus === "LULUS")
               .reduce((total, detail) => total + Number(detail.kelas_kuliah.matakuliah.sks), 0) ?? 0;

         const totalBobotLulusSemester =
            item.krs?.krs_detail
               .filter((detail) => detail.is_lulus === "LULUS")
               .reduce((total, detail) => total + Number(detail.nilai_bobot), 0) ?? 0;

         const sksPakaiSemester =
            item.krs?.krs_detail
               .filter((detail) => detail.dipakai === "IYA")
               .reduce((total, detail) => total + Number(detail.kelas_kuliah.matakuliah.sks), 0) ?? 0;

         const totalSksSemester =
            item.krs?.krs_detail.reduce((total, detail) => total + Number(detail.kelas_kuliah.matakuliah.sks), 0) ?? 0;

         const totalBobotSemester = item.krs?.krs_detail.reduce((total, detail) => total + Number(detail.nilai_bobot), 0) ?? 0;

         const sksSemester = Number(item.sks_semester) || 0;

         // ============================================================
         // TOTAL SKS KUMULATIF
         // ============================================================

         const totalSksSebelumnya = totalSksMap.get(idRiwayatPendidikan) ?? 0;

         const totalSks = totalSksSebelumnya + sksSemester;

         totalSksMap.set(idRiwayatPendidikan, totalSks);

         // ============================================================
         // SKS LULUS KUMULATIF
         // ============================================================

         const totalSksLulusSebelumnya = totalSksLulusMap.get(idRiwayatPendidikan) ?? 0;

         const sksLulus = totalSksLulusSebelumnya + sksLulusSemester;

         totalSksLulusMap.set(idRiwayatPendidikan, sksLulus);

         // ============================================================
         // TOTAL SKS PAKAI KUMULATIF
         // ============================================================

         const totalSksPakaiSebelumnya = totalSksPakaiMap.get(idRiwayatPendidikan) ?? 0;

         const totalSksPakai = totalSksPakaiSebelumnya + sksPakaiSemester;

         totalSksPakaiMap.set(idRiwayatPendidikan, totalSksPakai);

         // ============================================================
         // TOTAL BOBOT LULUS KUMULATIF
         // ============================================================

         const totalBobotLulusSebelumnya = totalBobotLulusMap.get(idRiwayatPendidikan) ?? 0;

         const totalBobotLulus = totalBobotLulusSebelumnya + totalBobotLulusSemester;

         totalBobotLulusMap.set(idRiwayatPendidikan, totalBobotLulus);

         // ============================================================
         // TOTAL BOBOT KUMULATIF
         // ============================================================

         const totalBobotSebelumnya = totalBobotMap.get(idRiwayatPendidikan) ?? 0;

         const totalBobot = totalBobotSebelumnya + totalBobotSemester;

         totalBobotMap.set(idRiwayatPendidikan, totalBobot);

         // ============================================================
         // IPK LULUS KUMULATIF
         // ============================================================

         const ipkLulus = sksLulus > 0 ? Number((totalBobotLulus / sksLulus).toFixed(2)) : 0;

         // ============================================================
         // IPK KUMULATIF
         // ============================================================

         const ipk = sksLulus > 0 ? Number((totalBobot / sksLulus).toFixed(2)) : 0;

         // ============================================================
         // IPS SEMESTER
         // ============================================================

         const ips = totalSksSemester > 0 ? Number((totalBobotSemester / totalSksSemester).toFixed(2)) : 0;

         // ============================================================
         // PAYLOAD
         // ============================================================

         payloadStatusSemester.push({
            id_riwayat_pendidikan: idRiwayatPendidikan,
            id_semester: Number(item.id_semester),
            id_status_mahasiswa: item.id_status_mahasiswa,
            sks_semester: sksSemester,
            total_sks: totalSks,
            biaya_kuliah_smt: Number(item.biaya_kuliah_smt),
            id_pembiayaan: item.id_pembiayaan,
            sks_lulus: sksLulus,
            ips,
            ipk_lulus: ipkLulus,
            ipk,
            total_sks_pakai: totalSksPakai,
         });
      }

      await submitHitungUlangStatusSemesterRepository(prisma, payloadStatusSemester);
   }

   await forgetByPattern("GET:/portal/mahasiswa/status-semester*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getCariMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { keyword: string };

   const data = await getCariMahasiswaRepository(prisma, sanitizeString(query?.keyword) ?? "");

   return reply.send({
      success: true,
      data,
   });
};

export const getDaftarStatusSemesterMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDaftarStatusSemesterMahasiswaRepository(prisma, query.id_riwayat_pendidikan),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDaftarSuntingKRSService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string; id_semester: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDaftarSuntingKRSRepository(prisma, query),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getConfigAddMatakuliahSuntigKRSService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string; id_semester: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getConfigAddMatakuliahSuntigKRSRepository(prisma, query),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitSuntigKRSService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PayloadSuntingKRS;
   const username = request.user?.preferred_username;

   const { id_riwayat_pendidikan, id_semester } = body.sunting_krs;
   const checkedIds = [...new Set(body.sunting_krs.kelas.filter((e) => e.checked === true).map((e) => e.id_kelas_kuliah))];

   // Tanpa pilihan, penyimpanan hanya akan mengubah KRS menjadi disetujui.
   if (checkedIds.length === 0) {
      return reply.status(400).send({
         success: false,
         message: "Pilih minimal satu kelas.",
      });
   }

   const [mahasiswa, periodeAktif, krsTersimpan, kelasKuliah] = await Promise.all([
      getProdiMahasiswa(prisma, id_riwayat_pendidikan),
      isPeriodeAktifRepository(prisma, id_semester),
      getKRSPeriodeRepository(prisma, id_riwayat_pendidikan, id_semester),
      getDetailKelasKuliahRepository(prisma, checkedIds),
   ]);

   if (!mahasiswa) {
      return reply.status(404).send({
         success: false,
         message: "Data mahasiswa tidak ditemukan.",
      });
   }

   const alasan = alasanTidakBisaDisunting({ status: krsTersimpan?.status ?? null, periode_aktif: periodeAktif });
   if (alasan) {
      return reply.status(409).send({
         success: false,
         message: alasan,
      });
   }

   if (kelasKuliah.length !== checkedIds.length || kelasKuliah.some((k) => Number(k.id_periode) !== id_semester)) {
      return reply.status(400).send({
         success: false,
         message: "Beberapa kelas tidak ditemukan pada periode ini.",
      });
   }

   if (krsTersimpan?.krs_detail.some((item) => checkedIds.includes(item.id_kelas_kuliah))) {
      return reply.status(400).send({
         success: false,
         message: "Beberapa kelas sudah terdaftar pada KRS mahasiswa.",
      });
   }

   const kelasPenuh = kelasKuliah.filter((k) => Number(k.terisi ?? 0) >= Number(k.kapasitas));
   if (kelasPenuh.length > 0) {
      return reply.status(400).send({
         success: false,
         message: `Kelas ${kelasPenuh.map((k) => k.matakuliah.nama).join(", ")} sudah penuh.`,
      });
   }

   // Validasi bentrok jadwal antar kelas yang dicentang (jadwal diambil dari DB, bukan payload)
   for (let i = 0; i < kelasKuliah.length; i++) {
      for (let j = i + 1; j < kelasKuliah.length; j++) {
         for (const jadwalA of kelasKuliah[i].kelas_kuliah_jadwal) {
            if (!jadwalA?.tanggal) continue;
            for (const jadwalB of kelasKuliah[j].kelas_kuliah_jadwal) {
               if (!jadwalB?.tanggal) continue;
               if (isJadwalBentrok(jadwalA, jadwalB)) {
                  return reply.status(400).send({
                     success: false,
                     message: `Jadwal ${kelasKuliah[i].matakuliah.nama} bentrok dengan ${kelasKuliah[j].matakuliah.nama}.`,
                  });
               }
            }
         }
      }
   }

   try {
      await prisma.$transaction(async (tx) => {
         await isiKursiKelasRepository(tx, checkedIds);

         const krs = await upsertKRSRepository(tx as PrismaClient, {
            id_riwayat_pendidikan,
            id_periode: id_semester,
            user_modified: username,
            status: "DISETUJUI" as StatusKrs,
         });

         await createKRSDetailSuntingKRSRepository(
            tx as PrismaClient,
            checkedIds.map((id_kelas_kuliah) => ({
               id_krs: krs.id,
               id_kelas_kuliah,
               status: "DISETUJUI" as StatusKrs,
               is_lulus: "TIDAK_LULUS" as LulusMatkul,
               user_modified: username,
               transkrip: "IYA" as IyaTidak,
               is_nilai_pemutihan: "TIDAK" as IyaTidak,
               dipakai: "IYA" as IyaTidak,
            })),
         );
      });
   } catch (error) {
      if (error instanceof KapasitasKelasTerpenuhiError) {
         return reply.status(400).send({
            success: false,
            message: "Kapasitas kelas sudah penuh. Silakan pilih kelas lain.",
         });
      }

      throw error;
   }

   await segarkanCachePengisianKRS(mahasiswa.nim);

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const deleteSuntigKRSService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_krs_detail: string };

   const krsDetail = await getKRSDetailUntukDihapusRepository(prisma, params.id_krs_detail);

   if (!krsDetail) {
      return reply.status(404).send({
         success: false,
         message: "Data tidak ditemukan",
      });
   }

   if (krsDetail.kelas_kuliah.kunci_nilai === "IYA") {
      return reply.status(409).send({
         success: false,
         message: "Nilai kelas ini sudah dikunci, jadi kelasnya tidak bisa dihapus dari KRS.",
      });
   }

   await deleteSuntigKRSRepository(prisma, {
      id_krs_detail: params.id_krs_detail,
      id_kelas_kuliah: krsDetail.id_kelas_kuliah,
   });
   await segarkanCachePengisianKRS(krsDetail.krs.riwayat_pendidikan.nim);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getPengisianKRSDaftarKRSTersimpanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string };

   const periode = await getPeriodeAktifRepository(prisma);

   const filter = {
      id_riwayat_pendidikan: query.id_riwayat_pendidikan,
      id_periode: Number(periode?.id_periode),
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getPengisianKRSDaftarKRSTersimpanRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};

// Ketiga service berikut tidak memakai cache: nilai, mahasiswa keluar, dan wisuda diubah dari menu lain yang tidak menghapus cache portal.
export const getMkMengulangService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string };
   const pengambilan = await getPengambilanMatakuliahRepository(prisma, query.id_riwayat_pendidikan);

   return reply.send({
      success: true,
      data: kelompokkanMengulang(
         pengambilan.map(({ krs, kelas_kuliah: { matakuliah }, nilai_huruf, is_lulus }) => ({
            id_periode: Number(krs.id_periode),
            periode: krs.periode.nama,
            nilai_huruf,
            is_lulus,
            matakuliah: { ...matakuliah, sks: matakuliah.sks === null ? null : Number(matakuliah.sks) },
         })),
      ),
   });
};

export const getBerhentiStudiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string };

   return reply.send({
      success: true,
      data: { lulus_do: await getBerhentiStudiRepository(prisma, query.id_riwayat_pendidikan) },
   });
};

export const getWisudaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_riwayat_pendidikan: string };

   return reply.send({
      success: true,
      data: await getWisudaRepository(prisma, query.id_riwayat_pendidikan),
   });
};
