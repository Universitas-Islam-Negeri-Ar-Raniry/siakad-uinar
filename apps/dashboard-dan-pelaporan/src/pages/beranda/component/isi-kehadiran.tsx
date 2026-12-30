import { formatAngka, type Dashboard } from "../utils";
import IsiRerata from "./isi-rerata";
import TautanDetail from "./tautan-detail";

export default function IsiKehadiran({ data }: Readonly<{ data: Dashboard["kehadiran"] }>) {
   return (
      <IsiRerata
         judul="Rerata Kehadiran Mahasiswa"
         nilai={data.hadir}
         total={data.tercatat}
         perProdi={data.per_prodi.map(({ id, nama, hadir, tercatat }) => ({ id, nama, nilai: hadir, total: tercatat }))}
         keterangan={`Dari ${formatAngka(data.pertemuan)} pertemuan yang presensinya terisi`}
         kosong="Belum ada data presensi pada periode ini."
         detail={<TautanDetail ke="/beranda/perkuliahan" judul="Rerata Kehadiran Mahasiswa" />}
      />
   );
}
