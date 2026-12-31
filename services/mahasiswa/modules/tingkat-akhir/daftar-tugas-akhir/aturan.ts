import { formatJam } from "../../../helpers/date";
import type { TugasAkhirMahasiswa } from "./repository";

const susunJadwalSidang = (jadwal: TugasAkhirMahasiswa["jadwal_ujian_ta"][number]) => {
   const daring = jadwal.jenis_ruangan === "DARING";

   return {
      id: jadwal.id,
      tahap: jadwal.tahap_aturan_tugas_akhir.tahap_tugas_akhir.nama,
      tanggal_ujian: jadwal.tanggal_ujian,
      jam_mulai: jadwal.jam_mulai ? formatJam(jadwal.jam_mulai.waktu) : null,
      jam_selesai: jadwal.jam_selesai ? formatJam(jadwal.jam_selesai.waktu) : null,
      jenis_ruangan: jadwal.jenis_ruangan,
      // Kolom ruang wajib diisi walau sidang daring, jadi ruang hanya dikirim untuk sidang luring.
      ruang: daring ? null : jadwal.ruang_kuliah.nama || jadwal.ruang_kuliah.kode,
      url_ujian: daring ? jadwal.url_ujian : null,
      mengulang: jadwal.mengulang === "IYA",
      penguji: jadwal.dosen_penguji_ta,
   };
};

export const susunTugasAkhir = ({
   aturan_tugas_akhir,
   tahap_aturan_tugas_akhir,
   id_tahap_aturan_tugas_akhir,
   dosen_pembimbing_ta,
   jadwal_ujian_ta,
   ...tugasAkhir
}: TugasAkhirMahasiswa) => ({
   ...tugasAkhir,
   jenis: aturan_tugas_akhir.jenis_aktivitas_mahasiswa.nama,
   tahap: tahap_aturan_tugas_akhir.tahap_tugas_akhir.nama,
   daftar_tahap: aturan_tugas_akhir.tahap_aturan_tugas_akhir.map((item) => ({
      id: item.id,
      nama: item.tahap_tugas_akhir.nama,
      saat_ini: item.id === id_tahap_aturan_tugas_akhir,
   })),
   pembimbing: dosen_pembimbing_ta,
   jadwal_sidang: jadwal_ujian_ta.map(susunJadwalSidang),
});
