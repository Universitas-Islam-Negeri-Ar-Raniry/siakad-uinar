import { DetailItem, DetailList } from "@/components/detail";
import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { formatTanggalID } from "@/lib/utils";
import { labelJenisProgram, labelPeriode, type PendaftarDetail } from "../../utils";

/** Pada form ubah: data pendaftaran hanya ditampilkan, tidak bisa diganti. */
export function RingkasanPendaftaran({ content }: { content?: PendaftarDetail | null }) {
   return (
      <FieldSet>
         <div className="space-y-1">
            <FieldLegend>Pendaftaran</FieldLegend>
            <FieldDescription>Kode, periode, jenis program, dan tanggal daftar tidak bisa diubah.</FieldDescription>
         </div>
         <FieldGroup className="gap-3">
            <div className="row gap-y-1">
               <DetailList col="12 col-md-6">
                  <DetailItem
                     label="Kode Pendaftar"
                     value={content?.kode_pendaftar ? <span className="font-mono font-medium">{content.kode_pendaftar}</span> : undefined}
                  />
                  <DetailItem
                     label="Tanggal Daftar"
                     value={content?.tanggal_daftar ? formatTanggalID(content.tanggal_daftar) : undefined}
                  />
               </DetailList>
               <DetailList col="12 col-md-6">
                  <DetailItem label="Periode" value={labelPeriode(content?.periode_pendaftaran) || undefined} />
                  <DetailItem label="Jenis Program" value={labelJenisProgram(content?.jenis_program_periode_pendaftaran) || undefined} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
