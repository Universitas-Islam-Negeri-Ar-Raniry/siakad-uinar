import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../../generated/prisma/client";
import { formatTanggal } from "../../../helpers/date";
import { getPeriodeMengajar } from "../../../helpers/pengajar";
import { getIdPeriodeAktif } from "../../../helpers/periode";
import { formatProgramStudi } from "../../../helpers/program-studi";
import { sendNotFound, sendUnauthorized } from "../../../helpers/respons";
import { countAllRepository, getAllRepository, getDetailRepository, getFilterRepository, getIsianRepository } from "./repository";

type Daftar = Awaited<ReturnType<typeof getAllRepository>>[number];
type Detail = NonNullable<Awaited<ReturnType<typeof getDetailRepository>>>;

type QueryDaftar = {
   limit: number;
   page: number;
   id_periode?: number;
   search?: string;
   tahun_kurikulum?: number;
   id_program_studi?: string;
   id_kelompok_matakuliah?: string;
};

type Isian = Awaited<ReturnType<typeof getIsianRepository>>;

const toDaftar = (matakuliah: Daftar) => {
   const terisi = (isian: { id_tahun_kurikulum: string }[]) =>
      isian.some((item) => item.id_tahun_kurikulum === matakuliah.id_tahun_kurikulum);

   return {
      id: matakuliah.id,
      kode: matakuliah.kode,
      nama: matakuliah.nama,
      sks: Number(matakuliah.sks),
      jenis: matakuliah.mapping_jenis_matakuliah?.nama ?? null,
      program_studi: formatProgramStudi(matakuliah.program_studi),
      tahun_kurikulum: Number(matakuliah.tahun_kurikulum.tahun),
      rps: terisi(matakuliah.matakuliah_rps),
      cpl: terisi(matakuliah.pemetaan_cpl_mk),
      cpmk: terisi(matakuliah.pemetaan_cpmk),
   };
};

const toDetail = (matakuliah: Detail) => ({
   id: matakuliah.id,
   kode: matakuliah.kode,
   nama: matakuliah.nama,
   nama_en: matakuliah.nama_en,
   sks: Number(matakuliah.sks),
   sks_tatap_muka: Number(matakuliah.sks_tatap_muka),
   sks_praktek: Number(matakuliah.sks_praktek),
   sks_praktek_lapangan: Number(matakuliah.sks_praktek_lapangan),
   sks_simulasi: Number(matakuliah.sks_simulasi),
   jenis: matakuliah.mapping_jenis_matakuliah?.nama ?? null,
   kelompok: matakuliah.kelompok_matakuliah?.nama ?? null,
   program_studi: formatProgramStudi(matakuliah.program_studi),
   tahun_kurikulum: Number(matakuliah.tahun_kurikulum.tahun),
   merupakan_mku: matakuliah.merupakan_mku === "IYA",
   ada_sap: matakuliah.ada_sap === "ADA",
   ada_silabus: matakuliah.ada_silabus === "ADA",
   ada_bahan_ajar: matakuliah.ada_bahan_ajar === "ADA",
   ada_diktat: matakuliah.ada_diktat === "ADA",
   koordinator: matakuliah.koordinator_matakuliah && {
      nip: matakuliah.koordinator_matakuliah.koordinator,
      nama: matakuliah.koordinator_matakuliah.nama_koordinator,
   },
   pengembang_rps: matakuliah.pengembang_rps.map(({ pengembang, nama_pengembang }) => ({ nip: pengembang, nama: nama_pengembang })),
});

/** Bobot komponen evaluasi yang dijumlahkan per basis (jenis evaluasi PDDikti) dan metodenya. */
const toPelaporan = (rencana: Isian["rencanaEvaluasi"]) => {
   const perBasis = new Map<string | null, Map<string | null, number>>();

   for (const { bobot, unsur_nilai } of rencana) {
      const metode = unsur_nilai.metode_evaluasi;
      const basis = metode?.jenis_evaluasi.nama ?? null;
      const nama = metode?.nama ?? null;
      const komponen = perBasis.get(basis) ?? new Map<string | null, number>();

      perBasis.set(basis, komponen.set(nama, (komponen.get(nama) ?? 0) + Number(bobot)));
   }

   return [...perBasis].map(([basis, komponen]) => ({
      basis,
      // Dibulatkan agar 0,1 + 0,2 tidak menjadi 0,30000000000000004.
      komponen: [...komponen].map(([nama, bobot]) => ({ nama, bobot: Number(bobot.toFixed(2)) })),
   }));
};

const toIsian = ({ pengajar, cpl, cpmk, rps, rencanaPembelajaran, rencanaEvaluasi }: Isian) => ({
   pengajar: pengajar.map(({ nip_dosen_pengajar, nama_dosen_pengajar }) => ({ nip: nip_dosen_pengajar, nama: nama_dosen_pengajar })),
   cpl: cpl.map(({ manajemen_cpl }) => manajemen_cpl),
   cpmk,
   rps: rps && { ...rps, tanggal_penyusunan: formatTanggal(rps.tanggal_penyusunan) },
   rencana_pembelajaran: rencanaPembelajaran.map(({ mapping_cpmk_pembelajaran, jenis_pertemuan, ...item }) => ({
      ...item,
      sesi: Number(item.sesi),
      jenis_pertemuan: jenis_pertemuan.nama,
      cpmk: mapping_cpmk_pembelajaran.map(({ pemetaan_cpmk }) => pemetaan_cpmk),
   })),
   rencana_evaluasi: rencanaEvaluasi.map((item) => ({
      id: item.id,
      bobot: Number(item.bobot),
      unsur_nilai: item.unsur_nilai.nama,
      metode: item.unsur_nilai.metode_evaluasi?.nama ?? null,
      jenis: item.unsur_nilai.metode_evaluasi?.jenis_evaluasi.nama ?? null,
      syarat_lulus: item.syarat_lulus_evaluasi.nama,
   })),
   pelaporan_evaluasi: toPelaporan(rencanaEvaluasi),
});

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
   }

   const { limit, page, search, ...query } = request.query as QueryDaftar;
   const idPeriode = query.id_periode ?? (await getIdPeriodeAktif(prisma));
   const filter = idPeriode ? { ...query, nip, id_periode: idPeriode, search: search?.trim() } : null;
   const total = filter ? await countAllRepository(prisma, filter) : 0;
   // Alamat halaman bisa menyimpan nomor yang sudah tidak ada, misalnya setelah datanya berkurang.
   const halaman = Math.min(page, Math.max(Math.ceil(total / limit) - 1, 0));
   const results = filter ? await getAllRepository(prisma, { ...filter, skip: halaman * limit, take: limit }) : [];

   return reply.send({
      success: true,
      data: results.map(toDaftar),
      total,
      meta: {
         page: halaman,
         limit,
      },
   });
};

/** Pilihan periode beserta pilihan filter lainnya. */
export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
   }

   const [data, { tahunKurikulum, programStudi, kelompok }] = await Promise.all([
      getPeriodeMengajar(prisma, nip),
      getFilterRepository(prisma, nip),
   ]);

   return reply.send({
      success: true,
      data,
      filter: {
         tahun_kurikulum: tahunKurikulum.map(({ tahun }) => Number(tahun)),
         program_studi: programStudi.map(({ id, ...item }) => ({ id, nama: formatProgramStudi(item) })),
         kelompok: kelompok.map(({ id, nama }) => ({ id, nama: nama ?? id })),
      },
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nip = request.user?.preferred_username;

   if (!nip) {
      return sendUnauthorized(reply);
   }

   const { id } = request.params as { id: string };
   const { id_periode: idDiminta } = request.query as { id_periode?: number };
   const [matakuliah, idAktif] = await Promise.all([getDetailRepository(prisma, { nip, id }), getIdPeriodeAktif(prisma)]);

   if (!matakuliah) {
      return sendNotFound(reply);
   }

   // RPS dan rencana berbeda tiap periode. Urutannya: yang diminta, yang aktif, lalu yang terbaru diajar.
   const diajar = (idPeriode?: number | null) => matakuliah.kelas_kuliah.find((kelas) => Number(kelas.periode.id_periode) === idPeriode);
   const { periode } = diajar(idDiminta) ?? diajar(idAktif) ?? matakuliah.kelas_kuliah[0]!;
   const isian = await getIsianRepository(prisma, {
      id_matakuliah: matakuliah.id,
      id_tahun_kurikulum: matakuliah.id_tahun_kurikulum,
      id_program_studi: matakuliah.id_program_studi,
      id_periode: Number(periode.id_periode),
   });

   return reply.send({
      success: true,
      data: {
         ...toDetail(matakuliah),
         periode: periode.nama,
         ...toIsian(isian),
      },
   });
};
