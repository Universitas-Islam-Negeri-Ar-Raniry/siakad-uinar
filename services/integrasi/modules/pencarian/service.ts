import type { PrismaClient } from "../../../../generated/prisma/client";
import { DataTidakLengkap, periodeSebelumnya, semesterPendek, statusAkm, statusMahasiswa, susunAlamat } from "./aturan";
import { getMahasiswaRepository, getPeriodeAktifRepository, getPeriodeRepository, type BarisPencarian } from "./repository";

type Periode = { id_periode: unknown; nama: string };

const kePeriode = ({ id_periode, nama }: Periode) => ({ kode: String(id_periode), nama });

const keAkm = (baris: BarisPencarian["status_semester"][number]) => {
   if (baris.semester === null) throw new DataTidakLengkap("semester pada AKM kosong");

   return { periode: kePeriode({ id_periode: baris.id_semester, nama: baris.periode.nama }), semester: Number(baris.semester) };
};

const keMahasiswa = (baris: BarisPencarian, berjalan: number, sebelumnya: number) => {
   const { mahasiswa: biodata, program_studi: prodi } = baris;
   const nama = biodata?.nama_mahasiswa?.trim();

   if (!biodata || !nama) throw new DataTidakLengkap("nama mahasiswa kosong");
   if (!/^\d{5}$/.test(prodi.kode)) throw new DataTidakLengkap("kode program studi bukan lima angka");

   const daftarAkm = baris.status_semester.filter(
      ({ id_semester }) => !semesterPendek(Number(id_semester)) && Number(id_semester) <= berjalan,
   );
   const terakhir = daftarAkm.at(0);

   return {
      nim: baris.nim,
      nama,
      prodi: { kode_pddikti: prodi.kode, nama: prodi.nama },
      fakultas: { id: prodi.fakultas.id, singkatan: prodi.fakultas.nama_singkat, nama: prodi.fakultas.nama },
      status: statusMahasiswa(baris.lulus_do?.id_jenis_keluar, terakhir?.id_status_mahasiswa, baris.id_status_mahasiswa),
      akm_terakhir: terakhir ? keAkm(terakhir) : null,
      akm_dua_periode: daftarAkm
         .filter(({ id_semester }) => [berjalan, sebelumnya].includes(Number(id_semester)))
         .map((item) => ({ ...keAkm(item), status: statusAkm(item.id_status_mahasiswa) })),
      tempat_lahir: biodata.tempat_lahir,
      tanggal_lahir: biodata.tanggal_lahir ? new Date(biodata.tanggal_lahir).toISOString().slice(0, 10) : null,
      kebangsaan: biodata.negara?.nama ?? null,
      alamat: susunAlamat(biodata),
      judul_tugas_akhir: baris.tugas_akhir.at(0)?.judul ?? null,
   };
};

export const cariMahasiswaService = async (prisma: PrismaClient, nim: string) => {
   const berjalan = await getPeriodeAktifRepository(prisma);

   if (!berjalan) throw new DataTidakLengkap("tidak ada periode aktif");

   const idBerjalan = Number(berjalan.id_periode);
   const idSebelumnya = periodeSebelumnya(idBerjalan);
   const [sebelumnya, baris] = await Promise.all([getPeriodeRepository(prisma, idSebelumnya), getMahasiswaRepository(prisma, nim)]);

   if (!sebelumnya) throw new DataTidakLengkap(`periode ${idSebelumnya} belum terdaftar`);

   return {
      periode_berjalan: kePeriode(berjalan),
      periode_sebelumnya: kePeriode(sebelumnya),
      mahasiswa: baris && keMahasiswa(baris, idBerjalan, idSebelumnya),
   };
};
