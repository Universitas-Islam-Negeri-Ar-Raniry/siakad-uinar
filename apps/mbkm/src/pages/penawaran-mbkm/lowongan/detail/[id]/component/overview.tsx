import { DetailItem, DetailList } from "@/components/detail";
import type { LowonganMbkm } from "@/lib/types/lowongan_mbkm";
import { formatTanggalID, joinNullable } from "@/lib/utils";

const formatTanggal = (value?: Date) => (value ? formatTanggalID(value, "dd MMMM yyyy") : undefined);

export default function Overview({ content }: { content?: LowonganMbkm }) {
   const unitPengampu = content?.program_studi_lowongan_mbkm_id_unit_pengampuToprogram_studi;
   const unitPelaksana = content?.program_studi_lowongan_mbkm_id_unit_pelaksanaToprogram_studi;
   const posisiPekerjaanMitra = content?.instansi?.posisi_pekerjaan_mitra ?? [];

   const kuota = Number(content?.kuota ?? 0);
   const sisaKuota = Number(content?.sisa_kuota ?? kuota);

   const tanggalMulai = formatTanggal(content?.tanggal_mulai);
   const tanggalSelesai = formatTanggal(content?.tanggal_selesai);

   return (
      <div className="row">
         <DetailList col="6">
            <DetailItem label="Kode Aktivitas" value={content?.kode} />
            <DetailItem label="Unit Pengampu" value={joinNullable(unitPengampu?.tingkat_pend?.jenjang, unitPengampu?.nama)} />
            <DetailItem label="Unit Pelaksana" value={joinNullable(unitPelaksana?.tingkat_pend?.jenjang, unitPelaksana?.nama)} />
            <DetailItem label="Periode Akademik" value={content?.periode?.nama} />
            <DetailItem label="Kuota" value={String(kuota)} />
            <DetailItem label="Sisa Kuota" value={String(sisaKuota)} />
         </DetailList>
         <DetailList col="6">
            <DetailItem label="Jenis Aktivitas" value={content?.jenis_aktivitas_mahasiswa?.nama} />
            <DetailItem label="Instansi Tujuan" value={content?.instansi?.nama} />
            <DetailItem
               label="Posisi"
               value={posisiPekerjaanMitra
                  .map((posisi) => posisi.posisi_pekerjaan?.nama)
                  .filter(Boolean)
                  .join(", ")}
            />
            <DetailItem label="Tanggal" value={tanggalMulai && [tanggalMulai, tanggalSelesai].filter(Boolean).join(" s.d. ")} />
            <DetailItem label="Durasi" value={content?.durasi_aktivitas} />
         </DetailList>
      </div>
   );
}
