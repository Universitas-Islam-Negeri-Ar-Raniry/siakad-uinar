import { StatusBadge } from "@/components/status-badge";
import { DetailItem, DetailList } from "@/lib/detail";
import type { AktivitasPrestasi } from "@/lib/types/aktivitas_prestasi";
import { enumToLabel, formatTanggalID, joinNullable } from "@/lib/utils";
import { Link } from "react-router-dom";

export default function DetailCard({ content }: { content: AktivitasPrestasi }) {
   return (
      <div className="row">
         <DetailList col="6">
            <DetailItem label="NIM" value={content?.riwayat_pendidikan?.nim} />
            <DetailItem label="Nama Mahasiswa" value={content?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa} />
            <DetailItem
               label="Program Studi"
               value={joinNullable(
                  content?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
                  content?.riwayat_pendidikan?.program_studi?.nama,
               )}
            />
            <DetailItem label="Jenis Aktivitas" value={content?.kelompok_aktivitas_mahasiswa?.jenis_aktivitas_mahasiswa?.nama} />
            <DetailItem label="Kelompok Aktivitas" value={content?.kelompok_aktivitas_mahasiswa?.nama} />
            <DetailItem label="Periode Akademik" value={content?.periode?.nama} />
            <DetailItem label="Nama Aktivitas" value={content?.nama_aktivitas} />
            <DetailItem label="Nama Aktivitas (EN)" value={content?.nama_aktivitas_en} />
            <DetailItem label="Tingkat Prestasi" value={content?.tingkat_prestasi?.nama} />
            <DetailItem label="Peringkat" value={content?.peringkat_aktivitas?.nama} />
            <DetailItem label="Jenis Kegiatan" value={enumToLabel(content?.jenis_kegiatan)} />
            <DetailItem label="Jabatan" value={content?.jabatan} />
            <DetailItem label="Lokasi Aktivitas" value={content?.lokasi_aktivitas} />
         </DetailList>
         <DetailList col="6">
            <DetailItem label="Penyelenggara" value={content?.penyelenggara} />
            <DetailItem label="Tanggal Mulai Aktivitas" value={formatTanggalID(content?.tanggal_mulai)} />
            <DetailItem label="Tanggal Akhir Aktivitas" value={formatTanggalID(content?.tanggal_selesai)} />
            <DetailItem label="Jenis Dokumen Pendukung" value={content?.jenis_dokumen_pendukung?.nama} />
            <DetailItem label="Nomor SK" value={content?.nomor_sk} />
            <DetailItem label="Tanggal SK" value={formatTanggalID(content?.tanggal_sk)} />
            <DetailItem
               label="Dokumen Pendukung"
               value={
                  <Link to={String(content?.link_dokumen_pendukung)} target="_blank">
                     {content?.nama_dokumen_pendukung}
                  </Link>
               }
            />
            <DetailItem label="Tanggal Pengajuan" value={formatTanggalID(content?.tanggal_pengajuan)} />
            <DetailItem label="Valid?" value={<StatusBadge status={content?.valid} />} />
            <DetailItem label="Tampil di SKPI?" value={<StatusBadge status={content?.tampil_di_skpi} />} />
            <DetailItem label="Validator" value={content?.validator} />
            <DetailItem label="Keterangan" value={content?.keterangan} />
         </DetailList>
      </div>
   );
}
