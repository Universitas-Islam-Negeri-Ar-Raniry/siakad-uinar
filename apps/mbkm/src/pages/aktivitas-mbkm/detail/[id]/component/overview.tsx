import { DetailItem, DetailList } from "@/components/detail";
import type { AktivitasMbkm } from "@/lib/types/aktivitas_mbkm";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { differenceInCalendarDays } from "date-fns";

const formatTanggal = (value?: Date) => (value ? formatTanggalID(value, "dd MMMM yyyy") : undefined);

const getDurasi = (mulai?: Date, selesai?: Date) => {
   if (!mulai || !selesai) return undefined;

   const hari = differenceInCalendarDays(new Date(selesai), new Date(mulai)) + 1;
   return hari > 0 ? `${hari} hari` : undefined;
};

export default function Overview({ content }: { content?: AktivitasMbkm }) {
   const riwayatPendidikan = content?.riwayat_pendidikan;
   const programStudi = riwayatPendidikan?.program_studi;
   const tanggalMulai = formatTanggal(content?.tanggal_mulai);
   const tanggalSelesai = formatTanggal(content?.tanggal_selesai);

   return (
      <div className="row">
         <DetailList col="6">
            <DetailItem
               label="Mahasiswa"
               value={riwayatPendidikan && joinNullable(riwayatPendidikan.nim, riwayatPendidikan.mahasiswa?.nama_mahasiswa)}
            />
            <DetailItem label="Program Studi" value={programStudi && joinNullable(programStudi.tingkat_pend?.jenjang, programStudi.nama)} />
            <DetailItem label="Periode Akademik" value={content?.periode?.nama} />
            <DetailItem label="Tahun Kurikulum" value={riwayatPendidikan?.tahun_kurikulum?.tahun} />
            <DetailItem label="Status Aktivitas" value={content?.status_aktivitas_mbkm?.nama} />
         </DetailList>
         <DetailList col="6">
            <DetailItem label="Jenis Aktivitas" value={content?.jenis_aktivitas_mahasiswa?.nama} />
            <DetailItem label="Instansi Tujuan" value={content?.instansi?.nama} />
            <DetailItem label="Posisi" value={content?.posisi_pekerjaan_mitra?.posisi_pekerjaan?.nama} />
            <DetailItem label="Tanggal Aktivitas" value={tanggalMulai && tanggalSelesai ? `${tanggalMulai} s.d. ${tanggalSelesai}` : undefined} />
            <DetailItem label="Durasi Aktivitas" value={getDurasi(content?.tanggal_mulai, content?.tanggal_selesai)} />
         </DetailList>
      </div>
   );
}
