/**
 * Menyamakan ID tabel referensi dengan ID Feeder dan mengisi tabel wilayah.
 * Dipakai untuk database yang referensinya telanjur diberi nomor urut sendiri dan belum berisi mahasiswa atau pendaftar.
 *
 *   bun scripts/perbaiki-referensi-feeder.ts              menampilkan rencana, sesi database read-only
 *   bun scripts/perbaiki-referensi-feeder.ts --uji        menjalankan semua perubahan, lalu rollback
 *   bun scripts/perbaiki-referensi-feeder.ts --terapkan   menyimpan perubahan
 *
 * Isi lama tabel disimpan di folder report/ sebelum ada yang ditulis.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { PrismaClient, type Prisma } from "../generated/prisma/client";
import { buatKlienFeeder } from "../services/administrasi/helpers/feeder";
import { petakanWilayah, type BarisFeeder } from "../services/administrasi/modules/sinkron-data/referensi";
import { petakanReferensi, susunRencana, type BarisLama, type Referensi } from "./lib/perbaikan-referensi";

const PER_PERMINTAAN = 20_000;
const PER_TULIS = 5000;

/** Tabel yang hanya berisi id dan nama (jenjang_pend.nama_en kosong di semua baris). */
const TABEL = [
   { tabel: "agama", act: "GetAgama", id: "id_agama", nama: "nama_agama" },
   { tabel: "alat_transportasi", act: "GetAlatTransportasi", id: "id_alat_transportasi", nama: "nama_alat_transportasi" },
   { tabel: "jalur_masuk", act: "GetJalurMasuk", id: "id_jalur_masuk", nama: "nama_jalur_masuk" },
   { tabel: "jenis_pendaftaran", act: "GetJenisPendaftaran", id: "id_jenis_daftar", nama: "nama_jenis_daftar" },
   { tabel: "jenis_prestasi", act: "GetJenisPrestasi", id: "id_jenis_prestasi", nama: "nama_jenis_prestasi" },
   { tabel: "jenis_tinggal", act: "GetJenisTinggal", id: "id_jenis_tinggal", nama: "nama_jenis_tinggal" },
   { tabel: "jenjang_pend", act: "GetJenjangPendidikan", id: "id_jenjang_didik", nama: "nama_jenjang_didik" },
   { tabel: "kebutuhan_khusus", act: "GetKebutuhanKhusus", id: "id_kebutuhan_khusus", nama: "nama_kebutuhan_khusus" },
   { tabel: "pekerjaan", act: "GetPekerjaan", id: "id_pekerjaan", nama: "nama_pekerjaan" },
   { tabel: "penghasilan", act: "GetPenghasilan", id: "id_penghasilan", nama: "nama_penghasilan" },
   { tabel: "tingkat_prestasi", act: "GetTingkatPrestasi", id: "id_tingkat_prestasi", nama: "nama_tingkat_prestasi" },
] as const;

type NamaTabel = (typeof TABEL)[number]["tabel"];
/** Bagian yang sama dari semua tabel di atas; union delegate Prisma tidak bisa dipanggil langsung. */
type DelegasiReferensi = {
   findMany: (args: { select: { id: true; nama: true }; orderBy: { id: "asc" } }) => Promise<BarisLama[]>;
   deleteMany: (args: { where: { id: { in: number[] } } }) => Promise<Prisma.BatchPayload>;
   createMany: (args: { data: Referensi[] }) => Promise<Prisma.BatchPayload>;
};

class Rollback extends Error {}

const mode = process.argv.includes("--terapkan") ? "terapkan" : process.argv.includes("--uji") ? "uji" : "rencana";
const url = new URL(process.env.DATABASE_URL ?? "");
const prisma = new PrismaClient({
   adapter: new PrismaPg({
      connectionString: url.href,
      options: mode === "rencana" ? "-c default_transaction_read_only=on" : undefined,
   }),
});
const feeder = buatKlienFeeder();
const signal = AbortSignal.timeout(120_000);

const delegasi = (db: Prisma.TransactionClient, tabel: NamaTabel) => db[tabel] as unknown as DelegasiReferensi;

const potong = <T>(isi: T[]) =>
   Array.from({ length: Math.ceil(isi.length / PER_TULIS) }, (_, i) => isi.slice(i * PER_TULIS, (i + 1) * PER_TULIS));

const ambilSemua = async (act: string, order: string) => {
   const semua: BarisFeeder[] = [];

   for (;;) {
      const halaman = await feeder.minta<BarisFeeder[]>(
         act,
         { order: `${order} asc`, limit: PER_PERMINTAAN, offset: semua.length },
         signal,
      );
      semua.push(...halaman);
      if (halaman.length < PER_PERMINTAAN) break;
   }
   if (semua.length === 0) throw new Error(`${act} tidak mengembalikan data`);

   return semua;
};

/** Mengubah arti ID berbahaya bila sudah ada orang yang merujuknya, jadi skrip berhenti. */
const pastikanBelumDipakai = async (db: Prisma.TransactionClient) => {
   const jumlah = {
      mahasiswa: await db.mahasiswa.count(),
      riwayat_pendidikan: await db.riwayat_pendidikan.count(),
      pendaftar: await db.pendaftar.count(),
   };
   if (Object.values(jumlah).some((n) => n > 0)) {
      throw new Error(`Database sudah berisi data yang merujuk referensi: ${JSON.stringify(jumlah)}. Tidak ada yang diubah.`);
   }
};

const perbaikiTabel = async (db: Prisma.TransactionClient, tabel: NamaTabel, data: Referensi[]) => {
   const model = delegasi(db, tabel);
   const { tambah, ganti, hapus } = susunRencana(await model.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } }), data);

   if (mode !== "rencana") {
      // Hapus lalu tambah: jauh lebih cepat dari ribuan update, dan relasi Restrict menolak bila barisnya ternyata dipakai.
      for (const id of potong([...ganti.map((item) => item.id), ...hapus])) await model.deleteMany({ where: { id: { in: id } } });
      for (const isi of potong([...ganti, ...tambah])) await model.createMany({ data: isi });
   }

   return { tabel, diganti: ganti.length, ditambah: tambah.length, dihapus: hapus.length };
};

/** Sudah dirujuk data lain dengan ID yang benar, jadi diperbarui di tempat. Isian manual ikut pindah bersama namanya. */
const perbaikiJenisAktivitas = async (db: Prisma.TransactionClient, data: (Referensi & { untuk_kampus_merdeka: boolean })[]) => {
   const lama = await db.jenis_aktivitas_mahasiswa.findMany();
   const { tambah, ganti, hapus } = susunRencana(lama, data);
   const petaNama = new Map(lama.map((item) => [item.nama, item]));
   const lengkap = ({ nama, untuk_kampus_merdeka }: (typeof data)[number]) => {
      const asal = petaNama.get(nama);

      return {
         nama,
         untuk_kampus_merdeka: asal?.untuk_kampus_merdeka ?? untuk_kampus_merdeka,
         nama_en: asal?.nama_en ?? null,
         deskripsi_kegiatan: asal?.deskripsi_kegiatan ?? null,
         create_at: asal?.create_at ?? null,
         update_at: asal?.update_at ?? null,
         user_modified: asal?.user_modified ?? null,
      };
   };

   if (mode !== "rencana") {
      for (const item of ganti) await db.jenis_aktivitas_mahasiswa.update({ where: { id: item.id }, data: lengkap(item) });
      await db.jenis_aktivitas_mahasiswa.createMany({ data: tambah.map((item) => ({ id: item.id, ...lengkap(item) })) });
      await db.jenis_aktivitas_mahasiswa.deleteMany({ where: { id: { in: hapus } } });
   }

   return { tabel: "jenis_aktivitas_mahasiswa", diganti: ganti.length, ditambah: tambah.length, dihapus: hapus.length };
};

const isiWilayah = async (db: Prisma.TransactionClient, level: ReturnType<typeof petakanWilayah>) => {
   const ada = new Set((await db.wilayah.findMany({ select: { id: true } })).map((item) => item.id));
   const baru = level.map((isi) => isi.filter((item) => !ada.has(item.id)));

   if (mode !== "rencana") {
      for (const isi of baru.flatMap((item) => potong(item))) await db.wilayah.createMany({ data: isi });
   }

   return { tabel: "wilayah", diganti: 0, ditambah: baru.flat().length, dihapus: 0 };
};

const simpanCadangan = async () => {
   const isi: Record<string, unknown[]> = { jenis_aktivitas_mahasiswa: await prisma.jenis_aktivitas_mahasiswa.findMany() };
   for (const { tabel } of TABEL)
      isi[tabel] = await delegasi(prisma, tabel).findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } });

   const folder = join(process.cwd(), "report");
   await mkdir(folder, { recursive: true });
   const berkas = join(folder, `referensi-sebelum-${mode}-${new Date().toISOString().replaceAll(/[:.]/g, "-")}.json`);
   await Bun.write(berkas, JSON.stringify({ database: `${url.host}${url.pathname}`, isi }));
   console.log(`Cadangan isi lama: ${berkas}`);
};

try {
   console.log(`Mode ${mode} pada ${url.host}${url.pathname}`);

   // Semua data Feeder dibaca dan diperiksa dulu: bila satu gagal, tidak ada yang ditulis.
   const [sumber, aktivitas, wilayah] = await Promise.all([
      Promise.all(TABEL.map(async ({ tabel, act, id, nama }) => ({ tabel, data: petakanReferensi(await ambilSemua(act, id), id, nama) }))),
      ambilSemua("GetJenisAktivitasMahasiswa", "id_jenis_aktivitas_mahasiswa"),
      ambilSemua("GetWilayah", "id_wilayah").then(petakanWilayah),
   ]);
   const kampusMerdeka = new Map(
      aktivitas.map((item) => [Number(item.id_jenis_aktivitas_mahasiswa), String(item.untuk_kampus_merdeka) === "1"]),
   );
   const dataAktivitas = petakanReferensi(aktivitas, "id_jenis_aktivitas_mahasiswa", "nama_jenis_aktivitas_mahasiswa").map((item) => ({
      ...item,
      untuk_kampus_merdeka: kampusMerdeka.get(item.id) ?? false,
   }));

   const jalankan = async (db: Prisma.TransactionClient) => {
      const hasil = [];
      for (const { tabel, data } of sumber) hasil.push(await perbaikiTabel(db, tabel, data));
      hasil.push(await perbaikiJenisAktivitas(db, dataAktivitas), await isiWilayah(db, wilayah));

      return hasil;
   };

   await pastikanBelumDipakai(prisma);

   if (mode === "rencana") {
      console.table(await jalankan(prisma));
   } else {
      await simpanCadangan();
      await prisma
         .$transaction(
            async (tx) => {
               await pastikanBelumDipakai(tx);
               console.table(await jalankan(tx));

               const sisa = (await jalankan(tx)).filter((item) => item.diganti + item.ditambah + item.dihapus > 0);
               if (sisa.length > 0) throw new Error(`Hasil belum sama dengan Feeder: ${JSON.stringify(sisa)}`);
               console.log("Terverifikasi: semua ID dan nama sama dengan Feeder.");

               if (mode === "uji") throw new Rollback();
            },
            { timeout: 90_000 },
         )
         .catch((error: unknown) => {
            if (!(error instanceof Rollback)) throw error;
            console.log("Rollback: tidak ada perubahan yang disimpan.");
         });

      if (mode === "terapkan") {
         // Raw SQL: Prisma tidak bisa mengatur sequence. Tanpa ini, jenis pendaftaran baru dari menu PMB bisa bentrok ID.
         await prisma.$queryRaw`SELECT setval(pg_get_serial_sequence('jenis_pendaftaran', 'id'), (SELECT max(id) FROM jenis_pendaftaran))::int AS nilai`;
         console.log("Perubahan disimpan.");
      }
   }
} finally {
   await prisma.$disconnect();
}
