import { FastifyReply, FastifyRequest } from "fastify";
import { sanitizeString } from "../../../../common/helper";
import { ID_LEMBAGA_AKREDITASI_BAN_PT } from "./constants";
import {
   checkDuplicateKodeRepository,
   checkDuplicateNomorUrutRepository,
   checkUpdateDuplicateKodeRepository,
   createProgramStudiRepository,
   deleteRepository,
   getAllRepository,
   getDetailRepository,
   getOptionsRepository,
   syncAkreditasiRepository,
   syncInformasiAkademikRepository,
   syncInformasiRepository,
   syncKontakRepository,
   syncPejabatRepository,
   updateProgramStudiRepository,
} from "./repository";
import { ProgramStudiPayload } from "../../../../../types/program_studi";
import { querystring } from "../../../../common/querystring";
import { InformasiAkademikProgramStudiPayload } from "../../../../../types/informasi_akademik_program_studi";
import { AkreditasiProgramStudiPayload } from "../../../../../types/akreditasi_program_studi";
import { KontakProgramStudiPayload } from "../../../../../types/kontak_program_studi";
import { InformasiProgramStudiPayload } from "../../../../../types/informasi_program_studi";
import { encode } from "html-entities";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";

export const createService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as ProgramStudiPayload & {
      pejabat_program_studi: {
         ketua: { value: string; label: string };
         sekretaris: { value: string; label: string };
      };
      informasi_akademik_program_studi: InformasiAkademikProgramStudiPayload;
      akreditasi_program_studi: AkreditasiProgramStudiPayload;
      kontak_program_studi: KontakProgramStudiPayload;
      informasi_program_studi: InformasiProgramStudiPayload;
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx: any) => {
      const dupKode = await checkDuplicateKodeRepository(tx, sanitizeString(body.kode) ?? "");

      if (dupKode) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      const nomorUrut = sanitizeString(body.nomor_urut) ?? null;

      if (nomorUrut && (await checkDuplicateNomorUrutRepository(tx, body.id_fakultas, nomorUrut))) {
         validationError.errors.nomor_urut = "Nomor urut sudah digunakan pada fakultas ini";
         return;
      }

      const prodi = await createProgramStudiRepository(tx, {
         id_fakultas: body.id_fakultas,
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         nama_en: sanitizeString(body.nama_en) ?? "",
         id_jenjang_pend: body.id_jenjang_pend,
         gelar: sanitizeString(body.gelar) ?? "",
         gelar_singkat: sanitizeString(body.gelar_singkat) ?? "",
         gelar_en: sanitizeString(body.gelar_en) ?? "",
         gelar_singkat_en: sanitizeString(body.gelar_singkat_en) ?? "",
         status: body.status,
         status_spmb: body.status_spmb,
         nama_singkat: sanitizeString(body.nama_singkat) ?? "",
         nomor_urut: nomorUrut,
         create_at: new Date(),
         user_modified: username,
      });

      await syncPejabatRepository(tx, {
         id_program_studi: prodi.id,
         ketua: sanitizeString(body.pejabat_program_studi.ketua.value) ?? "",
         nama_ketua: sanitizeString(body.pejabat_program_studi.ketua.label?.split(" - ")?.[1]) ?? "",
         sekretaris: sanitizeString(body.pejabat_program_studi.sekretaris.value) ?? "",
         nama_sekretaris: sanitizeString(body.pejabat_program_studi.sekretaris.label?.split(" - ")?.[1]) ?? "",
      });

      await syncInformasiAkademikRepository(tx, {
         id_program_studi: prodi.id,
         sks_lulus_minimal: body.informasi_akademik_program_studi.sks_lulus_minimal,
         ipk_lulus_minimal: body.informasi_akademik_program_studi.ipk_lulus_minimal,
         tugas_akhir_wajib_untuk_kelulusan: body.informasi_akademik_program_studi.tugas_akhir_wajib_untuk_kelulusan,
         id_jenis_aktivitas_mahasiswa: body.informasi_akademik_program_studi.id_jenis_aktivitas_mahasiswa,
         maks_dosen_pembimbing: body.informasi_akademik_program_studi.maks_dosen_pembimbing,
         maks_dosen_penguji: body.informasi_akademik_program_studi.maks_dosen_penguji,
      });

      const id_lembaga_akreditasi = sanitizeString(body.akreditasi_program_studi.id_lembaga_akreditasi);

      await syncAkreditasiRepository(tx, {
         id_program_studi: prodi.id,
         id_lembaga_akreditasi,
         id_akreditasi: sanitizeString(body.akreditasi_program_studi.id_akreditasi),
         nilai: body.akreditasi_program_studi.nilai,
         no_sk_akreditasi: sanitizeString(body.akreditasi_program_studi.no_sk_akreditasi) ?? "",
         tanggal_sk_akreditasi: body.akreditasi_program_studi.tanggal_sk_akreditasi
            ? new Date(body.akreditasi_program_studi.tanggal_sk_akreditasi)
            : undefined,
         tanggal_berlaku_akreditasi: body.akreditasi_program_studi.tanggal_berlaku_akreditasi
            ? new Date(body.akreditasi_program_studi.tanggal_berlaku_akreditasi)
            : undefined,
         tanggal_berakhir_akreditasi: body.akreditasi_program_studi.tanggal_berakhir_akreditasi
            ? new Date(body.akreditasi_program_studi.tanggal_berakhir_akreditasi)
            : undefined,
         id_kelompok_prodi:
            id_lembaga_akreditasi === ID_LEMBAGA_AKREDITASI_BAN_PT ? body.akreditasi_program_studi.id_kelompok_prodi : undefined,
         id_kebutuhan_lulusan:
            id_lembaga_akreditasi === ID_LEMBAGA_AKREDITASI_BAN_PT ? body.akreditasi_program_studi.id_kebutuhan_lulusan : undefined,
      });

      await syncKontakRepository(tx, {
         id_program_studi: prodi.id,
         alamat: sanitizeString(body.kontak_program_studi.alamat) ?? "",
         telepon: sanitizeString(body.kontak_program_studi.telepon) ?? "",
         email: sanitizeString(body.kontak_program_studi.email) ?? "",
         website: sanitizeString(body.kontak_program_studi.website) ?? "",
      });

      await syncInformasiRepository(tx, {
         id_program_studi: prodi.id,
         deskripsi: sanitizeString(encode(body.informasi_program_studi.deskripsi)) ?? "",
         visi: sanitizeString(encode(body.informasi_program_studi.visi)) ?? "",
         misi: sanitizeString(encode(body.informasi_program_studi.misi)) ?? "",
         kompetensi: sanitizeString(encode(body.informasi_program_studi.kompetensi)) ?? "",
         capaian: sanitizeString(encode(body.informasi_program_studi.capaian)) ?? "",
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/data-pelengkap/perguruan-tinggi/program-studi*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const id_program_studi = (request.params as { id_program_studi: string })?.id_program_studi;
   const body = request.body as ProgramStudiPayload & {
      pejabat_program_studi: {
         ketua: { value: string; label: string };
         sekretaris: { value: string; label: string };
      };
      informasi_akademik_program_studi: InformasiAkademikProgramStudiPayload;
      akreditasi_program_studi: AkreditasiProgramStudiPayload;
      kontak_program_studi: KontakProgramStudiPayload;
      informasi_program_studi: InformasiProgramStudiPayload;
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx: any) => {
      const dupKode = await checkUpdateDuplicateKodeRepository(tx, id_program_studi, sanitizeString(body.kode) ?? "");

      if (dupKode) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      const nomorUrut = sanitizeString(body.nomor_urut) ?? null;

      if (nomorUrut && (await checkDuplicateNomorUrutRepository(tx, body.id_fakultas, nomorUrut, id_program_studi))) {
         validationError.errors.nomor_urut = "Nomor urut sudah digunakan pada fakultas ini";
         return;
      }

      await updateProgramStudiRepository(tx, id_program_studi, {
         id_fakultas: body.id_fakultas,
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         nama_en: sanitizeString(body.nama_en) ?? "",
         id_jenjang_pend: body.id_jenjang_pend,
         gelar: sanitizeString(body.gelar) ?? "",
         gelar_singkat: sanitizeString(body.gelar_singkat) ?? "",
         gelar_en: sanitizeString(body.gelar_en) ?? "",
         gelar_singkat_en: sanitizeString(body.gelar_singkat_en) ?? "",
         status: body.status,
         status_spmb: body.status_spmb,
         nama_singkat: sanitizeString(body.nama_singkat) ?? "",
         nomor_urut: nomorUrut,
         create_at: new Date(),
         user_modified: username,
      });

      await syncPejabatRepository(tx, {
         id_program_studi: id_program_studi,
         ketua: sanitizeString(body.pejabat_program_studi.ketua.value) ?? "",
         nama_ketua: sanitizeString(body.pejabat_program_studi.ketua.label?.split(" - ")?.[1]) ?? "",
         sekretaris: sanitizeString(body.pejabat_program_studi.sekretaris.value) ?? "",
         nama_sekretaris: sanitizeString(body.pejabat_program_studi.sekretaris.label?.split(" - ")?.[1]) ?? "",
      });

      await syncInformasiAkademikRepository(tx, {
         id_program_studi: id_program_studi,
         sks_lulus_minimal: body.informasi_akademik_program_studi.sks_lulus_minimal,
         ipk_lulus_minimal: body.informasi_akademik_program_studi.ipk_lulus_minimal,
         tugas_akhir_wajib_untuk_kelulusan: body.informasi_akademik_program_studi.tugas_akhir_wajib_untuk_kelulusan,
         id_jenis_aktivitas_mahasiswa: body.informasi_akademik_program_studi.id_jenis_aktivitas_mahasiswa,
         maks_dosen_pembimbing: body.informasi_akademik_program_studi.maks_dosen_pembimbing,
         maks_dosen_penguji: body.informasi_akademik_program_studi.maks_dosen_penguji,
      });

      const id_lembaga_akreditasi = sanitizeString(body.akreditasi_program_studi.id_lembaga_akreditasi);

      await syncAkreditasiRepository(tx, {
         id_program_studi: id_program_studi,
         id_lembaga_akreditasi,
         id_akreditasi: sanitizeString(body.akreditasi_program_studi.id_akreditasi),
         nilai: body.akreditasi_program_studi.nilai,
         no_sk_akreditasi: sanitizeString(body.akreditasi_program_studi.no_sk_akreditasi) ?? "",
         tanggal_sk_akreditasi: body.akreditasi_program_studi.tanggal_sk_akreditasi
            ? new Date(body.akreditasi_program_studi.tanggal_sk_akreditasi)
            : undefined,
         tanggal_berlaku_akreditasi: body.akreditasi_program_studi.tanggal_berlaku_akreditasi
            ? new Date(body.akreditasi_program_studi.tanggal_berlaku_akreditasi)
            : undefined,
         tanggal_berakhir_akreditasi: body.akreditasi_program_studi.tanggal_berakhir_akreditasi
            ? new Date(body.akreditasi_program_studi.tanggal_berakhir_akreditasi)
            : undefined,
         id_kelompok_prodi:
            id_lembaga_akreditasi === ID_LEMBAGA_AKREDITASI_BAN_PT ? body.akreditasi_program_studi.id_kelompok_prodi : undefined,
         id_kebutuhan_lulusan:
            id_lembaga_akreditasi === ID_LEMBAGA_AKREDITASI_BAN_PT ? body.akreditasi_program_studi.id_kebutuhan_lulusan : undefined,
      });

      await syncKontakRepository(tx, {
         id_program_studi: id_program_studi,
         alamat: sanitizeString(body.kontak_program_studi.alamat) ?? "",
         telepon: sanitizeString(body.kontak_program_studi.telepon) ?? "",
         email: sanitizeString(body.kontak_program_studi.email) ?? "",
         website: sanitizeString(body.kontak_program_studi.website) ?? "",
      });

      await syncInformasiRepository(tx, {
         id_program_studi: id_program_studi,
         deskripsi: sanitizeString(encode(body.informasi_program_studi.deskripsi)) ?? "",
         visi: sanitizeString(encode(body.informasi_program_studi.visi)) ?? "",
         misi: sanitizeString(encode(body.informasi_program_studi.misi)) ?? "",
         kompetensi: sanitizeString(encode(body.informasi_program_studi.kompetensi)) ?? "",
         capaian: sanitizeString(encode(body.informasi_program_studi.capaian)) ?? "",
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/data-pelengkap/perguruan-tinggi/program-studi*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getOptionsService = async (prisma: any, reply: FastifyReply) => {
   const content = await getOptionsRepository(prisma);

   return reply.send({
      success: true,
      data: content,
   });
};

export const getAllService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page) || 0,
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

export const deleteService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);
   await forgetByPattern("GET:/data-pelengkap/perguruan-tinggi/program-studi*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const id_program_studi = (request.params as { id_program_studi: string })?.id_program_studi;

   const data = await getDetailRepository(prisma, id_program_studi);

   return reply.send({
      success: true,
      data,
   });
};
