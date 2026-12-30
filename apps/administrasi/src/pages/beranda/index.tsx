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
   const sekolah = useStatusSinkron("/sinkron-data/sekolah");
   const biodata = useStatusSinkron("/sinkron-data/biodata-mahasiswa");
   const riwayat = useStatusSinkron("/sinkron-data/riwayat-pendidikan");
   const kurikulum = useStatusSinkron("/sinkron-data/kurikulum-prodi");
   const mataKuliah = useStatusSinkron("/sinkron-data/mata-kuliah");
   const mataKuliahKurikulum = useStatusSinkron("/sinkron-data/mata-kuliah-kurikulum");
   const kurikulumMahasiswa = useStatusSinkron("/sinkron-data/kurikulum-mahasiswa");
   const kelasKuliah = useStatusSinkron("/sinkron-data/kelas-kuliah");
   const krsMahasiswa = useStatusSinkron("/sinkron-data/krs-mahasiswa");
   const nilaiMahasiswa = useStatusSinkron("/sinkron-data/nilai-mahasiswa");
   const statusSemester = useStatusSinkron("/sinkron-data/status-semester");
   const universitasLuar = useStatusSinkron("/sinkron-data/universitas-luar");
   const prodiLuar = useStatusSinkron("/sinkron-data/prodi-luar");
   const daftarSinkron = [
      { nama: "Sekolah", ...sekolah },
      { nama: "Biodata mahasiswa", ...biodata },
      { nama: "Riwayat pendidikan", ...riwayat },
      { nama: "Kurikulum prodi", ...kurikulum, satuan: "kurikulum baru" },
      { nama: "Mata kuliah", ...mataKuliah, satuan: "mata kuliah baru" },
      { nama: "Mata kuliah kurikulum", ...mataKuliahKurikulum, satuan: "mata kuliah kurikulum baru" },
      { nama: "Kurikulum mahasiswa", ...kurikulumMahasiswa, satuan: "mahasiswa diperbarui" },
      { nama: "Kelas kuliah", ...kelasKuliah, satuan: "kelas baru" },
      { nama: "KRS mahasiswa", ...krsMahasiswa, satuan: "mata kuliah KRS ditambah atau disetujui" },
      { nama: "Nilai mahasiswa", ...nilaiMahasiswa, satuan: "nilai diisi atau diperbarui" },
      { nama: "Status semester", ...statusSemester, satuan: "baris ditambah atau diperbarui" },
      { nama: "Universitas luar", ...universitasLuar },
      { nama: "Prodi luar", ...prodiLuar },
   ];

   if (ringkasan.error) {
      return <GagalMemuat title="Ringkasan beranda" onRetry={() => void ringkasan.refetch()} />;
   }

   const data = ringkasan.content.pengguna ? (ringkasan.content as Ringkasan) : null;

   return (
      <Skeleton
         loading={ringkasan.isLoading || sekolah.isLoading || biodata.isLoading || riwayat.isLoading}
         name="beranda"
         select="viewport"
         snapshotConfig={snapshotConfig}
      >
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
