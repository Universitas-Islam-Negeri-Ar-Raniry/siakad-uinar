import { DetailItem, DetailList } from "@/lib/detail";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { joinNullable } from "@/lib/utils";

export default function Overview({ content }: { content: KelasKuliahJadwal }) {
   return (
      <div className="row">
         <DetailList col="6">
            <DetailItem
               label="Program Studi"
               value={joinNullable(content?.kelas_kuliah?.program_studi?.tingkat_pend?.jenjang, content?.kelas_kuliah?.program_studi?.nama)}
            />
            <DetailItem
               label="Mata Kuliah"
               value={joinNullable(
                  content?.kelas_kuliah?.matakuliah?.kode,
                  content?.kelas_kuliah?.matakuliah?.nama,
                  `${content?.kelas_kuliah?.matakuliah?.sks} sks`,
               )}
            />
            <DetailItem label="Kurikulum" value={content?.kelas_kuliah?.tahun_kurikulum?.tahun} />
            <DetailItem label="Kapasistas" value={content?.kelas_kuliah?.kapasitas} />
         </DetailList>
         <DetailList col="6">
            <DetailItem label="Periode" value={content?.periode?.nama} />
            <DetailItem label="Nama Kelas" value={content?.kelas_kuliah?.nama} />
            <DetailItem label="Sistem Kuliah" value={content?.kelas_kuliah?.sistem_kuliah?.nama} />
            <DetailItem label="Peserta" value={content?.kelas_kuliah?.terisi} />
         </DetailList>
      </div>
   );
}
