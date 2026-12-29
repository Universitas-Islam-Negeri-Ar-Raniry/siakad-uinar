import { formatAngka, formatPersen, type Dashboard } from "../utils";
import IsiRerata from "./isi-rerata";

export default function IsiPembelajaran({ data, periode }: Readonly<{ data: Dashboard["pembelajaran"]; periode: string }>) {
   const terlaksana = formatAngka(data.terlaksana);
   const sesi = formatAngka(data.sesi);

   return (
      <IsiRerata
         judul="Rerata Aktivitas Pembelajaran"
         nilai={data.terlaksana}
         total={data.sesi}
         perProdi={data.per_prodi.map(({ id, nama, terlaksana, sesi }) => ({ id, nama, nilai: terlaksana, total: sesi }))}
         keterangan={`${terlaksana} dari ${sesi} sesi sudah dilaksanakan`}
         kosong="Belum ada sesi perkuliahan pada periode ini."
         detail={{
            ringkasan: `${periode}: ${formatPersen(data.terlaksana, data.sesi)}, ${terlaksana} dari ${sesi} sesi sudah dilaksanakan.`,
            kolom: { nilai: "Terlaksana", sisa: "Belum", persen: "Realisasi" },
            catatan:
               "Angka dalam sesi perkuliahan. Terlaksana berarti sesi berstatus dimulai atau selesai; sesi yang diganti tidak dihitung.",
         }}
      />
   );
}
