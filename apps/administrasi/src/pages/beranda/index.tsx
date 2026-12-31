import { GagalMemuat } from "@/components/gagal-memuat";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useStatusSinkron } from "@/pages/sinkron-data/use-status-sinkron";
import { Skeleton } from "boneyard-js/react";
import { motion, useReducedMotion } from "framer-motion";
import AngkaRingkas from "./component/angka-ringkas";
import AplikasiTeratas from "./component/aplikasi-teratas";
import GrafikPermintaan from "./component/grafik-permintaan";
import PenggunaPerPeran from "./component/pengguna-per-peran";
import PerluPerhatian from "./component/perlu-perhatian";
import StatusSinkron from "./component/status-sinkron";
import { endpoint, type Ringkasan } from "./utils";

// Boneyard ikut merekam baris yang tersembunyi di scroll area, sehingga skeleton-nya menimpa card di bawahnya.
const snapshotConfig = { excludeSelectors: ["[data-slot=scroll-area] li:nth-child(n+4)", "[data-slot=scroll-area-scrollbar]"] };

export default function Index() {
   const reduceMotion = useReducedMotion();
   const ringkasan = useGetQueryDetail<Partial<Ringkasan>>({ endpoint, forceEnable: true });
   const { statusUntuk, isLoading: statusDimuat, error, refetch } = useStatusSinkron();
   const daftarSinkron = [
      { nama: "Sekolah", endpoint: "/sinkron-data/sekolah" },
      { nama: "Biodata mahasiswa", endpoint: "/sinkron-data/biodata-mahasiswa" },
      { nama: "Riwayat pendidikan", endpoint: "/sinkron-data/riwayat-pendidikan" },
      { nama: "Kurikulum prodi", endpoint: "/sinkron-data/kurikulum-prodi", satuan: "kurikulum baru" },
      { nama: "Mata kuliah", endpoint: "/sinkron-data/mata-kuliah", satuan: "mata kuliah baru" },
      { nama: "Mata kuliah kurikulum", endpoint: "/sinkron-data/mata-kuliah-kurikulum", satuan: "mata kuliah kurikulum baru" },
      { nama: "Kurikulum mahasiswa", endpoint: "/sinkron-data/kurikulum-mahasiswa", satuan: "mahasiswa diperbarui" },
      { nama: "Kelas kuliah", endpoint: "/sinkron-data/kelas-kuliah", satuan: "kelas baru" },
      {
         nama: "Jadwal kuliah dan ruang",
         endpoint: "/sinkron-data/jadwal-kuliah",
         satuan: "jadwal kelas dan ruang ditambah atau diperbarui",
      },
      { nama: "KRS mahasiswa", endpoint: "/sinkron-data/krs-mahasiswa", satuan: "mata kuliah KRS ditambah atau disetujui" },
      { nama: "Nilai mahasiswa", endpoint: "/sinkron-data/nilai-mahasiswa", satuan: "nilai diisi atau diperbarui" },
      { nama: "Status semester", endpoint: "/sinkron-data/status-semester", satuan: "baris ditambah atau diperbarui" },
      { nama: "Tugas akhir", endpoint: "/sinkron-data/tugas-akhir", satuan: "tugas akhir dan jadwal sidang ditambahkan" },
      { nama: "Kelulusan", endpoint: "/sinkron-data/kelulusan", satuan: "data ditambahkan" },
      { nama: "Universitas luar", endpoint: "/sinkron-data/universitas-luar" },
      { nama: "Prodi luar", endpoint: "/sinkron-data/prodi-luar" },
   ].map(({ endpoint, ...item }) => ({ ...item, content: statusUntuk(endpoint), error, refetch }));

   if (ringkasan.error) {
      return <GagalMemuat title="Ringkasan beranda" onRetry={() => void ringkasan.refetch()} />;
   }

   const data = ringkasan.content.pengguna ? (ringkasan.content as Ringkasan) : null;

   return (
      <Skeleton loading={ringkasan.isLoading || statusDimuat} name="beranda" select="viewport" snapshotConfig={snapshotConfig}>
         {data && (
            <motion.div
               initial={reduceMotion ? false : { opacity: 0, y: 8 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.2 }}
               className="flex flex-col gap-4"
            >
               <h1 className="text-xl font-semibold">Beranda</h1>
               <PerluPerhatian peringatan={data.peringatan} daftarSinkron={daftarSinkron} />
               <AngkaRingkas data={data} />
               <div className="grid gap-4 lg:grid-cols-3">
                  <div className="min-w-0 lg:col-span-2">
                     <GrafikPermintaan data={data.permintaan_harian} />
                  </div>
                  <StatusSinkron daftar={daftarSinkron} />
               </div>
               <div className="grid gap-4 lg:grid-cols-2">
                  <AplikasiTeratas data={data.aplikasi_teratas} />
                  <PenggunaPerPeran data={data.pengguna.per_peran} />
               </div>
            </motion.div>
         )}
      </Skeleton>
   );
}
