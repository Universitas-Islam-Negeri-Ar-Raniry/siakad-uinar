import { formatAngka, formatPersen, type Dashboard } from "../utils";
import DetailRerata from "./detail-rerata";
import IsiRerata from "./isi-rerata";

export default function IsiKehadiran({ data, periode }: Readonly<{ data: Dashboard["kehadiran"]; periode: string }>) {
   const pertemuan = formatAngka(data.pertemuan);
   const rerata = {
      judul: "Rerata Kehadiran Mahasiswa",
      perProdi: data.per_prodi.map(({ id, nama, hadir, tercatat }) => ({ id, nama, nilai: hadir, total: tercatat })),
   };

   return (
      <IsiRerata
         {...rerata}
         nilai={data.hadir}
         total={data.tercatat}
         keterangan={`Dari ${pertemuan} pertemuan yang presensinya terisi`}
         kosong="Belum ada data presensi pada periode ini."
         detail={
            <DetailRerata
               {...rerata}
               ringkasan={`${periode}: ${formatPersen(data.hadir, data.tercatat)} dari ${formatAngka(data.tercatat)} catatan presensi pada ${pertemuan} pertemuan.`}
               kolom={{ nilai: "Hadir", sisa: "Tidak hadir", persen: "Kehadiran" }}
               catatan="Angka dalam catatan presensi. Tidak hadir mencakup ijin, sakit, dan alfa."
            />
         }
      />
   );
}
