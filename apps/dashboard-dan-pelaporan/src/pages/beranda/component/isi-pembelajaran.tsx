import { formatAngka, type Dashboard } from "../utils";
import IsiRerata from "./isi-rerata";
import TautanDetail from "./tautan-detail";

export default function IsiPembelajaran({ data }: Readonly<{ data: Dashboard["pembelajaran"] }>) {
   return (
      <IsiRerata
         judul="Rerata Aktivitas Pembelajaran"
         nilai={data.terlaksana}
         total={data.sesi}
         perProdi={data.per_prodi.map(({ id, nama, terlaksana, sesi }) => ({ id, nama, nilai: terlaksana, total: sesi }))}
         keterangan={`${formatAngka(data.terlaksana)} dari ${formatAngka(data.sesi)} sesi sudah dilaksanakan`}
         kosong="Belum ada sesi perkuliahan pada periode ini."
         detail={<TautanDetail ke="/beranda/perkuliahan" judul="Rerata Aktivitas Pembelajaran" />}
      />
   );
}
