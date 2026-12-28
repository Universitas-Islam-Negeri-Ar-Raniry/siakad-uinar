import { DetailItem, DetailList } from "@/components/detail";
import type { PendaftarDetail } from "../../../utils";

/** Ringkasan pendaftar di atas isi tab, agar konteks pendaftar tetap terlihat di tiap tab. */
export default function RingkasanPendaftar({ content }: Readonly<{ content?: PendaftarDetail }>) {
   const periode = content?.periode_pendaftaran;

   return (
      <div className="rounded-r-md border-l-4 border-primary/30 bg-primary/5 px-4 py-3">
         <div className="row gap-y-1">
            <DetailList col="12 col-md-6">
               <DetailItem label="Kode" value={content?.kode_pendaftar} />
               <DetailItem label="Periode" value={periode?.periode?.nama} />
               <DetailItem label="Jalur Pendaftaran" value={periode?.jalur_pendaftaran?.nama} />
            </DetailList>
            <DetailList col="12 col-md-6">
               <DetailItem label="Nama" value={content?.nama_mahasiswa} />
               <DetailItem label="Gelombang" value={periode?.gelombang?.nama} />
               <DetailItem label="Sistem Kuliah" value={periode?.sistem_kuliah?.nama} />
            </DetailList>
         </div>
      </div>
   );
}
