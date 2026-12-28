import { StatusBadge } from "@/components/status-badge";
import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { formatTanggalID, joinNullable } from "@/lib/utils";

export default function Info({ content }: { content: KelasKuliahJadwal }) {
   return (
      <div className="row mt-4">
         <DetailList col="6">
            <DetailItem label="Pertemuan ke" value={content?.sesi} />
            <DetailItem label="Tanggal Jadwal" value={formatTanggalID(content?.tanggal)} />
            <DetailItem label="Waktu Mulai" value={String(content?.jam_mulai?.waktu)} />
            <DetailItem label="Waktu Selesai" value={String(content?.jam_selesai?.waktu)} />
            <DetailItem label="Jenis Pertemuan" value={content?.jenis_pertemuan?.nama} />
            <DetailItem
               label="Metode Pembelajaran"
               value={joinNullable(content?.kelas_kuliah?.lingkup_kelas?.nama, content?.kelas_kuliah?.mode_kelas?.nama)}
            />
         </DetailList>
         <DetailList col="6">
            <DetailItem
               label="Ruang Kuliah"
               value={joinNullable(content?.ruang_kuliah?.kode, content?.ruang_kuliah?.nama, content?.ruang_kuliah?.keterangan)}
            />
            <DetailItem label="Status" value={<StatusBadge status={content?.status_jadwal} />} />
            <DetailItem
               label="Rencana Materi"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.rencana_materi) }} />}
            />
            <DetailItem
               label="Realisasi Materi"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.realisasi_materi) }} />}
            />
         </DetailList>
      </div>
   );
}
