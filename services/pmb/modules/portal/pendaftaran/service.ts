import type { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { forgetByPattern, remember } from "../../../helpers/redis/cache";
import {
   cariPerguruanTinggiRepository,
   cariSekolahRepository,
   cariWilayahRepository,
   getDetailRepository,
   getFormOptionsRepository,
   getJenjangDiterimaRepository,
   getKeluargaRepository,
   getPendidikanFormOptionsRepository,
   getPendidikanRepository,
   getPilihanProdiOwnerRepository,
   getProdiPerguruanTinggiRepository,
   upsertKeluargaRepository,
} from "../../pendaftar/repository";
import {
   createPilihanProdiService,
   createService,
   deletePilihanProdiService,
   updatePilihanProdiService,
   updateService,
   handleForeignKey,
   pesanKebutuhanKhususTidakSah,
   toKeluargaPayload,
   updateUrutanPilihanProdiService,
   type OrangTuaBody,
   type WaliBody,
   upsertPendidikanService,
} from "../../pendaftar/service";
import { getStatusVerifikasiPendaftarRepository } from "../../pendaftar/repository";
import type { AkunPendaftar } from "./guard";
import {
   finalisasiRepository,
   getAksesRepository,
   getKelengkapanRepository,
   getMilikAkunRepository,
   getPendaftaranAkunDiPeriodeRepository,
   getPrefillIbuRepository,
   getTagihanFormulirRepository,
   getPeriodeRepository,
   getPilihanRepository,
   getProdiTersediaRepository,
   type AksesPendaftar,
} from "./repository";
import { getTahapanSeleksiRepository } from "../../public/periode/jadwal";
import { ambilFotoDrive, getFotoRepository } from "../../pendaftar/foto";
import { fotoUntukKlien } from "../../pendaftar/verifikasi-berkas";
import { alasanKartu, ringkasPerbaikan, tahapanDenganRuangPendaftar } from "../../kartu-peserta/aturan";
import { dokumenKartu, jamRentang, tanggalPanjang } from "../../kartu-peserta/dokumen";
import { getRuangPesertaPendaftarRepository } from "../../kartu-peserta/repository";
import { dokumenBuktiDiterima } from "../../kelulusan/dokumen";
import { daftarUlangPendaftar } from "./daftar-ulang";
import { getPenetapanRepository } from "../../kelulusan/repository";
import { buatPdf } from "../../../lib/pdf";
import { alasanBelumBayar, alasanTolakAksiJalur, butuhLunas, pilihanKurang, tagihanUntukKlien, type AksiPortal } from "../../tagihan/aturan";
import { dokumenBuktiFinalisasi } from "./dokumen-finalisasi";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;

export const hariIni = () => DateHelper.toISODate(new Date()) ?? "";
const akun = (request: FastifyRequest) => request.akunPendaftar as AkunPendaftar;

export const gagal = (reply: FastifyReply, status: number, message: string, errors?: Record<string, string>) =>
   reply.status(status).send({ success: false, message, ...(errors ? { errors } : {}) });

/** Data portal ditulis lewat service admin; cache GET admin `/pendaftar*` dibuang agar admin melihat data terbaru. */
export const lupakanCacheAdmin = () => forgetByPattern("GET:/pendaftar*");

/**
 * Batas pengisian: tanggal akhir finalisasi, tetapi tidak lebih awal dari tanggal berakhir pendaftaran
 * agar pendaftar yang mendaftar di hari terakhir tetap bisa melengkapi data.
 */
const batasUbah = (periode: { tanggal_berakhir: Date | string; tanggal_akhir_finalisasi: Date | string }) => {
   const berakhir = DateHelper.toISODate(periode.tanggal_berakhir) ?? "";
   const finalisasi = DateHelper.toISODate(periode.tanggal_akhir_finalisasi) ?? "";
   return finalisasi > berakhir ? finalisasi : berakhir;
};

/** Alasan pendaftaran tidak bisa diubah lagi; `null` bila masih boleh. */
export const alasanTerkunci = (akses: AksesPendaftar): string | null => {
   if (akses.aktif !== "IYA") return "Pendaftaran Anda dinonaktifkan. Hubungi panitia PMB.";
   if (akses.finalisasi_data === "IYA") return "Data pendaftaran sudah difinalisasi dan tidak dapat diubah.";
   if (akses.periode_pendaftaran.status !== "AKTIF") return "Periode pendaftaran sudah tidak aktif.";
   if (hariIni() > batasUbah(akses.periode_pendaftaran)) return "Batas waktu pengisian dan finalisasi data sudah lewat.";
   return null;
};

/** Muat pendaftar milik akun dari `:id_pendaftar`; balas 404 bila bukan miliknya. */
export const muatAkses = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   const akses = await getAksesRepository(prisma, id_pendaftar, akun(request).id);
   if (!akses) {
      gagal(reply, 404, "Data pendaftaran tidak ditemukan.");
      return null;
   }
   return akses;
};

/** Bungkus service admin untuk perubahan data: cek kepemilikan, kunci, dan gerbang bayar formulir (menurut `aksi`), jalankan, lalu buang cache admin. */
export const ubah =
   (handler: Handler, siapkan: ((request: FastifyRequest, akses: AksesPendaftar) => void) | undefined, aksi: AksiPortal): Handler =>
   async (prisma, request, reply) => {
      const akses = await muatAkses(prisma, request, reply);
      if (!akses) return reply;

      const terkunci = alasanTerkunci(akses);
      if (terkunci) return gagal(reply, 409, terkunci);

      const tolakJalur = alasanTolakAksiJalur(aksi, akses.periode_pendaftaran.khusus_klaim);
      if (tolakJalur) return gagal(reply, 409, tolakJalur);

      const belumBayar = butuhLunas(aksi) ? alasanBelumBayar(akses) : null;
      if (belumBayar) return gagal(reply, 409, belumBayar);

      siapkan?.(request, akses);
      await handler(prisma, request, reply);
      if (reply.statusCode < 400) await lupakanCacheAdmin();
      return reply;
   };

export const getMilikAkunService: Handler = async (prisma, request, reply) => {
   const pendaftaran = await getMilikAkunRepository(prisma, akun(request).id);
   const data = await Promise.all(
      pendaftaran.map(async (item) => {
         const [kelengkapan, tagihan] = await Promise.all([
            getKelengkapanRepository(prisma, item.id),
            getTagihanFormulirRepository(prisma, item.id),
         ]);

         return {
            ...item,
            jalur: item.periode_pendaftaran.khusus_klaim === "IYA" ? "NASIONAL" : "MANDIRI",
            jumlah_pilihan_wajib: Number(item.jenis_program_periode_pendaftaran.jumlah_pilihan_wajib),
            ada_tagihan_formulir: tagihan !== null,
            kelengkapan,
         };
      }),
   );

   return reply.send({ success: true, data });
};

/** Opsi referensi biodata dan keluarga; daftar periode (berisi pengaturan internal) tidak ikut dikirim. */
export const getFormOptionsService: Handler = async (prisma, _request, reply) => {
   const data = await remember({
      key: "portal:pendaftaran:form-options",
      callback: async () => {
         const { periode_pendaftaran: _periode, ...opsi } = await getFormOptionsRepository(prisma);
         return opsi;
      },
   });

   return reply.send({ success: true, data });
};

const cari =
   (repo: (prisma: PrismaClient, query: string) => Promise<unknown>): Handler =>
   async (prisma, request, reply) => {
      const { query } = request.query as { query: string };
      return reply.send({ success: true, data: await repo(prisma, query.trim()) });
   };

export const cariWilayahService = cari(cariWilayahRepository);
export const cariSekolahService = cari(cariSekolahRepository);
export const cariPerguruanTinggiService = cari(cariPerguruanTinggiRepository);

export const getProdiPerguruanTinggiService: Handler = async (prisma, request, reply) => {
   const { id_all_pt } = request.params as { id_all_pt: string };
   return reply.send({ success: true, data: await getProdiPerguruanTinggiRepository(prisma, id_all_pt) });
};

/** Pendaftaran baru hanya untuk periode AKTIF yang sedang dibuka, satu per akun per periode. */
export const createPendaftaranService: Handler = async (prisma, request, reply) => {
   const body = request.body as { id_periode_pendaftaran: string; aktif?: string; finalisasi_data?: string };
   const periode = await getPeriodeRepository(prisma, body.id_periode_pendaftaran);
   const hari = hariIni();

   if (
      !periode ||
      periode.status !== "AKTIF" ||
      hari < (DateHelper.toISODate(periode.tanggal_mulai) ?? "") ||
      hari > (DateHelper.toISODate(periode.tanggal_berakhir) ?? "")
   ) {
      return gagal(reply, 400, "Validasi gagal", { id_periode_pendaftaran: "Periode pendaftaran ini sedang tidak dibuka." });
   }

   const ada = await getPendaftaranAkunDiPeriodeRepository(prisma, akun(request).id, body.id_periode_pendaftaran);
   if (ada) {
      return reply.status(409).send({
         success: false,
         message: "Anda sudah memiliki pendaftaran pada periode ini.",
         data: { id: ada.id },
      });
   }

   body.aktif = "IYA";
   body.finalisasi_data = "TIDAK";
   await createService(prisma, request, reply, { id_auth_user: akun(request).id });
   if (reply.statusCode < 400) await lupakanCacheAdmin();
   return reply;
};

/** Seluruh data pendaftaran untuk wizard: biodata, keluarga, pendidikan, pilihan, dan status kelengkapan. */
export const getDetailPendaftaranService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;

   const [pendaftar, keluarga, { pendidikan }, pilihan, prodi_tersedia, kelengkapan, foto] = await Promise.all([
      getDetailRepository(prisma, akses.id),
      getKeluargaRepository(prisma, akses.id),
      getPendidikanRepository(prisma, akses.id),
      getPilihanRepository(prisma, akses.id),
      getProdiTersediaRepository(prisma, akses.id_jenis_program_periode_pendaftaran),
      getKelengkapanRepository(prisma, akses.id),
      getFotoRepository(prisma, akses.id),
   ]);
   const [periode, tahapan_seleksi] = pendaftar
      ? await Promise.all([
           getPeriodeRepository(prisma, pendaftar.id_periode_pendaftaran),
           getTahapanSeleksiRepository(prisma, pendaftar.id_periode_pendaftaran, akses.id_jenis_program_periode_pendaftaran),
        ])
      : [null, []];
   const [tagihan, prefill_ibu] = await Promise.all([
      getTagihanFormulirRepository(prisma, akses.id),
      getPrefillIbuRepository(prisma, akses.id),
   ]);
   const [kartu, kelulusan, daftar_ulang] = await Promise.all([
      alasanKartuPendaftar(prisma, akses),
      hasilKelulusanPendaftar(prisma, akses),
      daftarUlangPendaftar(prisma, akses),
   ]);
   const kartuAlasan = kartu.alasan;
   const perbaikan = ringkasPerbaikan({
      final: akses.finalisasi_data === "IYA",
      berkas_tidak_valid: kelengkapan.berkas_tidak_valid,
      berkas_wajib: kelengkapan.berkas_wajib,
      berkas_terisi: kelengkapan.berkas_terisi,
      foto_ada: Boolean(foto?.foto_link_view),
      status_foto: foto?.status_verifikasi_foto ?? null,
   });

   return reply.send({
      success: true,
      data: {
         pendaftar,
         periode,
         keluarga,
         pendidikan,
         pilihan,
         prodi_tersedia,
         jumlah_pilihan: Number(akses.jenis_program_periode_pendaftaran.jumlah_pilihan),
         jumlah_pilihan_wajib: Number(akses.jenis_program_periode_pendaftaran.jumlah_pilihan_wajib),
         kelengkapan,
         tagihan_formulir: tagihanUntukKlien(tagihan, hariIni()),
         status_bayar_formulir: akses.status_bayar_formulir,
         jalur: akses.periode_pendaftaran.khusus_klaim === "IYA" ? "NASIONAL" : "MANDIRI",
         prefill_ibu,
         foto: foto ? fotoUntukKlien(foto) : null,
         terkunci: alasanTerkunci(akses),
         // Pendaftar hanya melihat ruang tempat ia ditempatkan, bukan semua ruang jadwal.
         tahapan_seleksi: tahapanDenganRuangPendaftar(tahapan_seleksi, kartu.jadwal),
         kartu: { tersedia: kartuAlasan === null, alasan: kartuAlasan },
         // Kosong sampai hari pengumuman dan kelulusan jenis program ditetapkan; nilai tidak pernah dikirim.
         kelulusan,
         // Kosong sebelum diumumkan atau bila tidak diterima.
         daftar_ulang,
         // Berkas yang harus diperbaiki pendaftar final; foto yang belum ada dipisah karena tanpa batas perbaikan.
         perbaikan_berkas: {
            jumlah: perbaikan.jumlah,
            foto_perlu: perbaikan.foto_perlu,
            batas: DateHelper.toISODate(akses.periode_pendaftaran.tanggal_akhir_perbaikan_berkas),
         },
      },
   });
};

/** Admin bisa menonaktifkan pendaftar; nilai itu tidak boleh tertimpa saat pendaftar menyimpan biodata. */
export const updateBiodataService = ubah(updateService, (request, akses) => {
   Object.assign(request.body as object, { aktif: akses.aktif, finalisasi_data: akses.finalisasi_data });
}, "biodata");

type KeluargaBody = { ayah: OrangTuaBody; ibu: OrangTuaBody; wali?: WaliBody | null };

/** Simpan ayah, ibu, dan wali dalam satu transaksi. Wali kosong (`null`/tidak dikirim) menghapus data wali. */
export const upsertKeluargaPortalService = ubah(async (prisma, request, reply) => {
   const { id_pendaftar } = request.params as { id_pendaftar: string };
   const body = request.body as KeluargaBody;
   const hari = hariIni();
   const errors: Record<string, string> = {};

   for (const jenis of ["ayah", "ibu", "wali"] as const) {
      const data = body[jenis];
      if (data?.tanggal_lahir && data.tanggal_lahir > hari)
         errors[`${jenis}/tanggal_lahir`] = "Tanggal lahir tidak boleh setelah hari ini.";
   }
   for (const jenis of ["ayah", "ibu"] as const) {
      const pesan = pesanKebutuhanKhususTidakSah(body[jenis].id_kebutuhan_khusus);
      if (pesan) errors[`${jenis}/id_kebutuhan_khusus`] = pesan;
   }
   if (Object.keys(errors).length) return gagal(reply, 400, "Validasi gagal", errors);

   try {
      await prisma.$transaction(async (tx) => {
         await upsertKeluargaRepository(tx, id_pendaftar, toKeluargaPayload("ayah", body.ayah, request));
         await upsertKeluargaRepository(tx, id_pendaftar, toKeluargaPayload("ibu", body.ibu, request));
         if (body.wali) await upsertKeluargaRepository(tx, id_pendaftar, toKeluargaPayload("wali", body.wali, request));
         else await tx.wali_pendaftar.deleteMany({ where: { id_pendaftar } });
      });
   } catch (error) {
      return handleForeignKey(error, reply);
   }

   return reply.send({ success: true, message: "Data keluarga berhasil disimpan." });
}, undefined, "keluarga");

export const getPendidikanFormOptionsService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;

   const diterima = await getJenjangDiterimaRepository(prisma, akses.id);
   if (!diterima) return gagal(reply, 404, "Data pendaftaran tidak ditemukan.");

   return reply.send({
      success: true,
      data: { tingkat_pend: diterima.tingkat_pend, ...(await getPendidikanFormOptionsRepository(prisma, diterima.id_jenjang_pend)) },
   });
};

export const upsertPendidikanPortalService = ubah(upsertPendidikanService, undefined, "pendidikan");

const isiIdPendaftar = (request: FastifyRequest, akses: AksesPendaftar) => {
   Object.assign(request.body as object, { id_pendaftar: akses.id });
};

export const createPilihanService = ubah(createPilihanProdiService, isiIdPendaftar, "pilihan");
export const updateUrutanPilihanService = ubah(updateUrutanPilihanProdiService, isiIdPendaftar, "pilihan");

/** Pilihan harus milik pendaftar di URL; selain itu dianggap tidak ditemukan. */
const pilihanMilik =
   (handler: Handler): Handler =>
   async (prisma, request, reply) => {
      const { id_pendaftar, id_pilihan_prodi_pendaftar } = request.params as { id_pendaftar: string; id_pilihan_prodi_pendaftar: string };
      const pilihan = await getPilihanProdiOwnerRepository(prisma, id_pilihan_prodi_pendaftar);
      if (pilihan?.pendaftar.id !== id_pendaftar) return gagal(reply, 404, "Data pilihan program studi tidak ditemukan.");
      return handler(prisma, request, reply);
   };

export const updatePilihanService = ubah(pilihanMilik(updatePilihanProdiService), undefined, "pilihan");
export const deletePilihanService = ubah(pilihanMilik(deletePilihanProdiService), undefined, "pilihan");

const dataPenempatan = (akses: AksesPendaftar) => ({
   id: akses.id,
   id_periode_pendaftaran: akses.periode_pendaftaran.id,
   id_jenis_program_periode_pendaftaran: akses.id_jenis_program_periode_pendaftaran,
});

const alasanKartuPendaftar = async (prisma: PrismaClient, akses: AksesPendaftar) => {
   const [status, jadwal] = await Promise.all([
      getStatusVerifikasiPendaftarRepository(prisma, [akses.id]),
      getRuangPesertaPendaftarRepository(prisma, dataPenempatan(akses)),
   ]);
   // Pendaftar nonaktif tidak boleh mengunduh kartu walau berkasnya sudah terverifikasi.
   const alasan =
      akses.aktif !== "IYA"
         ? "Pendaftaran Anda dinonaktifkan. Hubungi panitia PMB."
         : alasanKartu({ status: status.get(akses.id) ?? "BELUM_FINALISASI", jadwal });
   return { alasan, jadwal };
};

/** Kartu PDF portal: dibuat dari data terkini, hanya bila berkas terverifikasi dan pendaftar punya ruang di setiap tahapan. */
export const kartuPesertaService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;

   const { alasan } = await alasanKartuPendaftar(prisma, akses);
   if (alasan) return gagal(reply, 409, alasan);

   const [pendaftar, jadwal, foto] = await Promise.all([
      prisma.pendaftar.findUnique({
         where: { id: akses.id },
         select: {
            kode_pendaftar: true,
            nama_mahasiswa: true,
            periode_pendaftaran: { select: { periode: { select: { nama: true } }, jalur_pendaftaran: { select: { nama: true } } } },
            jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
            pilihan_prodi_pendaftar: { select: { program_studi: { select: { nama: true } } }, orderBy: { pilihan_ke: "asc" } },
         },
      }),
      getRuangPesertaPendaftarRepository(prisma, dataPenempatan(akses)),
      getFotoRepository(prisma, akses.id).then((f) => ambilFotoDrive(f?.foto_link_view ?? null)),
   ]);
   if (!pendaftar) return gagal(reply, 404, "Data pendaftaran tidak ditemukan.");

   const pdf = await buatPdf(
      dokumenKartu({
         periode: `${pendaftar.periode_pendaftaran.jalur_pendaftaran.nama} — ${pendaftar.periode_pendaftaran.periode.nama}`,
         kode_pendaftar: pendaftar.kode_pendaftar,
         nama: pendaftar.nama_mahasiswa,
         jenis_program: pendaftar.jenis_program_periode_pendaftaran.jenis_program.nama,
         prodi: pendaftar.pilihan_prodi_pendaftar.map((item) => item.program_studi.nama),
         foto: foto ? `data:${foto.mime};base64,${foto.buffer.toString("base64")}` : null,
         tahapan: jadwal.map((item) => ({
            nama: item.nama,
            tanggal: tanggalPanjang(item.tanggal_mulai, item.tanggal_selesai),
            jam: jamRentang(item.jam_mulai, item.jam_selesai),
            ruang: item.ruang ?? "-",
         })),
      }),
   );

   return reply
      .header("Content-Type", "application/pdf")
      .header("Content-Disposition", `inline; filename="kartu-${pendaftar.kode_pendaftar.replace(/[^\w.-]/g, "_")}.pdf"`)
      .header("Cache-Control", "private, no-store")
      .send(pdf);
};

/** Finalisasi mensyaratkan berkas administrasi wajib, data ayah, ibu, pendidikan, dan jumlah pilihan wajib sudah lengkap. */
export const finalisasiService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;

   const terkunci = alasanTerkunci(akses);
   if (terkunci) return gagal(reply, 409, terkunci);

   const belumBayar = butuhLunas("finalisasi") ? alasanBelumBayar(akses) : null;
   if (belumBayar) return gagal(reply, 409, belumBayar);

   const lengkap = await getKelengkapanRepository(prisma, akses.id);
   const foto = await getFotoRepository(prisma, akses.id);
   const wajib = Number(akses.jenis_program_periode_pendaftaran.jumlah_pilihan_wajib);
   const errors: Record<string, string> = {};
   if (!foto?.foto_link_view) errors.foto = "Pas foto belum diunggah.";
   if (lengkap.berkas_terisi < lengkap.berkas_wajib) {
      errors.berkas = `Berkas administrasi wajib baru ${lengkap.berkas_terisi} dari ${lengkap.berkas_wajib}.`;
   }
   if (!lengkap.ayah) errors.ayah = "Data ayah belum diisi.";
   if (!lengkap.ibu) errors.ibu = "Data ibu belum diisi.";
   if (!lengkap.pendidikan) errors.pendidikan = "Data pendidikan terakhir belum diisi.";
   if (pilihanKurang({ jumlah: lengkap.jumlah_pilihan, wajib, khusus_klaim: akses.periode_pendaftaran.khusus_klaim })) errors.pilihan = `Pilihan program studi baru ${lengkap.jumlah_pilihan} dari minimal ${wajib}.`;
   if (Object.keys(errors).length > 0) return gagal(reply, 400, "Data pendaftaran belum lengkap.", errors);

   await finalisasiRepository(prisma, akses.id);
   await lupakanCacheAdmin();

   return reply.send({ success: true, message: "Data pendaftaran berhasil difinalisasi." });
};

/**
 * Hasil kelulusan untuk pendaftar: `diumumkan: false` sebelum hari pengumuman atau sebelum jenis programnya
 * ditetapkan; sesudahnya diterima (dengan prodi) atau tidak. Pendaftar tanpa pilihan DITERIMA = tidak diterima.
 */
const hasilKelulusanPendaftar = async (prisma: PrismaClient, akses: AksesPendaftar) => {
   const penetapan = await getPenetapanRepository(prisma, akses.id_jenis_program_periode_pendaftaran);
   if (!penetapan?.diumumkan) return { diumumkan: false as const };
   const terima = await prisma.pilihan_prodi_pendaftar.findFirst({
      where: { id_pendaftar: akses.id, status_lulus: "DITERIMA" },
      select: { program_studi: { select: { nama: true } } },
   });
   if (!terima) return { diumumkan: true as const, diterima: false as const };
   return { diumumkan: true as const, diterima: true as const, prodi: terima.program_studi.nama, jenis_program: penetapan.jenis_program.nama };
};

/** PDF bukti diterima; hanya setelah diumumkan dan bila pendaftar diterima. */
export const buktiDiterimaService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;

   const hasil = await hasilKelulusanPendaftar(prisma, akses);
   if (!hasil.diumumkan || !hasil.diterima) return gagal(reply, 409, "Bukti diterima belum tersedia.");

   const pendaftar = await prisma.pendaftar.findUnique({
      where: { id: akses.id },
      select: {
         kode_pendaftar: true,
         nama_mahasiswa: true,
         periode_pendaftaran: {
            select: {
               tanggal_awal_daftar_ulang: true,
               tanggal_akhir_daftar_ulang: true,
               periode: { select: { nama: true } },
               jalur_pendaftaran: { select: { nama: true } },
            },
         },
      },
   });
   if (!pendaftar) return gagal(reply, 404, "Data pendaftaran tidak ditemukan.");

   const pdf = await buatPdf(
      dokumenBuktiDiterima({
         nama: pendaftar.nama_mahasiswa,
         kode: pendaftar.kode_pendaftar,
         prodi: hasil.prodi,
         jenis_program: hasil.jenis_program,
         periode: `${pendaftar.periode_pendaftaran.jalur_pendaftaran.nama} — ${pendaftar.periode_pendaftaran.periode.nama}`,
         daftar_ulang: { mulai: pendaftar.periode_pendaftaran.tanggal_awal_daftar_ulang, selesai: pendaftar.periode_pendaftaran.tanggal_akhir_daftar_ulang },
         dicetak: new Date(),
      }),
   );

   return reply
      .header("Content-Type", "application/pdf")
      .header("Content-Disposition", `inline; filename="bukti-diterima-${pendaftar.kode_pendaftar.replace(/[^\w.-]/g, "_")}.pdf"`)
      .header("Cache-Control", "private, no-store")
      .send(pdf);
};

/** PDF ringkasan finalisasi; hanya tersedia setelah data pendaftaran dikunci. */
export const buktiFinalisasiService: Handler = async (prisma, request, reply) => {
   const akses = await muatAkses(prisma, request, reply);
   if (!akses) return reply;
   if (akses.finalisasi_data !== "IYA") return gagal(reply, 409, "Bukti finalisasi belum tersedia.");

   const pendaftar = await prisma.pendaftar.findUnique({
      where: { id: akses.id },
      select: {
         kode_pendaftar: true,
         nama_mahasiswa: true,
         periode_pendaftaran: {
            select: {
               periode: { select: { nama: true } },
               jalur_pendaftaran: { select: { nama: true } },
            },
         },
         jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
         pilihan_prodi_pendaftar: {
            select: { pilihan_ke: true, program_studi: { select: { nama: true } } },
            orderBy: { pilihan_ke: "asc" },
         },
      },
   });
   if (!pendaftar) return gagal(reply, 404, "Data pendaftaran tidak ditemukan.");

   const pdf = await buatPdf(
      dokumenBuktiFinalisasi({
         nama: pendaftar.nama_mahasiswa,
         kode: pendaftar.kode_pendaftar,
         periode: pendaftar.periode_pendaftaran.periode.nama,
         jalur: pendaftar.periode_pendaftaran.jalur_pendaftaran.nama,
         jenis_program: pendaftar.jenis_program_periode_pendaftaran.jenis_program.nama,
         prodi: pendaftar.pilihan_prodi_pendaftar.map((pilihan) => pilihan.program_studi.nama),
         dicetak: new Date(),
      }),
   );

   return reply
      .header("Content-Type", "application/pdf")
      .header("Content-Disposition", `inline; filename="bukti-finalisasi-${pendaftar.kode_pendaftar.replace(/[^\w.-]/g, "_")}.pdf"`)
      .header("Cache-Control", "private, no-store")
      .send(pdf);
};

/** Riwayat notifikasi penting untuk semua pendaftaran milik akun yang sedang login. */
export const notifikasiPortalService: Handler = async (prisma, request, reply) => {
   const idAuth = akun(request).id;
   const pendaftar = await prisma.pendaftar.findMany({
      where: { id_auth_user: idAuth },
      select: { id: true },
   });
   const ids = new Set(pendaftar.map((item) => item.id));
   const rows = await prisma.pmb_email_outbox.findMany({
      orderBy: [{ created_at: "desc" }],
      take: 100,
      select: { id: true, event_type: true, payload: true, sent_at: true, failed_at: true, created_at: true },
   });
   const data = rows
      .filter((row) => {
         const payload = row.payload;
         return typeof payload === "object" && payload !== null && "id_pendaftar" in payload && typeof payload.id_pendaftar === "string" && ids.has(payload.id_pendaftar);
      })
      .map((row) => ({
         id: row.id,
         jenis: row.event_type,
         status: row.failed_at ? "GAGAL" : row.sent_at ? "TERKIRIM" : "MENUNGGU",
         dibuat_pada: row.created_at.toISOString(),
      }));

   return reply.send({ success: true, data });
};
