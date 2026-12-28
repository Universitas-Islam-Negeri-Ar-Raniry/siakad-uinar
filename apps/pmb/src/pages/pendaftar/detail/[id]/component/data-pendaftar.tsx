import { DetailItem, DetailList } from "@/components/detail";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { enumToLabel, formatTanggalID } from "@/lib/utils";
import type { ReactNode } from "react";
import {
   labelJenisKelamin,
   labelJenisProgram,
   labelKebutuhanKhusus,
   labelPeriode,
   optionsGolonganDarah,
   type PendaftarDetail,
} from "../../../utils";

const mono = (value?: string | null) => (value ? <span className="font-mono tabular-nums">{value}</span> : undefined);

function Section({ title, children }: { title: string; children: ReactNode }) {
   return (
      <FieldSet>
         <FieldLegend>{title}</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row gap-y-1">{children}</div>
         </FieldGroup>
      </FieldSet>
   );
}

export default function DataPendaftar({ content }: { content?: PendaftarDetail }) {
   const kecamatan = content?.wilayah;
   const kabupatenKota = kecamatan?.wilayah;
   const provinsi = kabupatenKota?.wilayah;
   const golonganDarah = optionsGolonganDarah.find((item) => item.value === content?.golongan_darah)?.label;

   return (
      <>
         <Section title="Pendaftaran">
            <DetailList col="12 col-md-6">
               <DetailItem
                  label="Kode Pendaftar"
                  value={content?.kode_pendaftar ? <span className="font-mono font-medium">{content.kode_pendaftar}</span> : undefined}
               />
               <DetailItem label="Periode" value={labelPeriode(content?.periode_pendaftaran) || undefined} />
               <DetailItem label="Jenis Program" value={labelJenisProgram(content?.jenis_program_periode_pendaftaran) || undefined} />
               <DetailItem label="Tanggal Daftar" value={content?.tanggal_daftar ? formatTanggalID(content.tanggal_daftar) : undefined} />
            </DetailList>
            <DetailList col="12 col-md-6">
               <DetailItem
                  label="Status"
                  value={content ? <StatusBadge status={content.aktif === iya_tidak.IYA ? "AKTIF" : "TIDAK_AKTIF"} /> : undefined}
               />
               <DetailItem
                  label="Finalisasi Data"
                  value={
                     content ? (
                        <Badge variant="outline">{content.finalisasi_data === iya_tidak.IYA ? "Data final" : "Belum final"}</Badge>
                     ) : undefined
                  }
               />
            </DetailList>
         </Section>

         <FieldSeparator className="my-6" />

         <Section title="Data Pribadi">
            <DetailList col="12 col-md-6">
               <DetailItem label="Nama Lengkap" value={content?.nama_mahasiswa} />
               <DetailItem label="Jenis Kelamin" value={labelJenisKelamin(content?.jenis_kelamin)} />
               <DetailItem
                  label="Tempat, Tanggal Lahir"
                  value={
                     content?.tempat_lahir
                        ? `${content.tempat_lahir}, ${formatTanggalID(content.tanggal_lahir, "dd MMMM yyyy")}`
                        : undefined
                  }
               />
            </DetailList>
            <DetailList col="12 col-md-6">
               <DetailItem label="Agama" value={content?.agama?.nama} />
               <DetailItem label="Kewarganegaraan" value={content?.negara?.nama} />
               <DetailItem label="Golongan Darah" value={golonganDarah} />
            </DetailList>
         </Section>

         <FieldSeparator className="my-6" />

         <Section title="Nomor Identitas">
            <DetailList col="12 col-md-6">
               <DetailItem label="NIK" value={mono(content?.nik)} />
               <DetailItem label="Nomor KK" value={mono(content?.nomor_kk)} />
            </DetailList>
            <DetailList col="12 col-md-6">
               <DetailItem label="NISN" value={mono(content?.nisn)} />
               <DetailItem label="NPWP" value={mono(content?.npwp)} />
            </DetailList>
         </Section>

         <FieldSeparator className="my-6" />

         <Section title="Alamat Tinggal">
            <DetailList col="12 col-md-6">
               <DetailItem label="Jalan" value={content?.jalan} />
               <DetailItem label="Dusun / Lingkungan" value={content?.dusun} />
               <DetailItem
                  label="RT / RW"
                  value={content?.rt || content?.rw ? `${content?.rt || "-"} / ${content?.rw || "-"}` : undefined}
               />
               <DetailItem label="Kelurahan / Desa" value={content?.kelurahan} />
               <DetailItem label="Kode Pos" value={mono(content?.kode_pos ? String(content.kode_pos) : undefined)} />
            </DetailList>
            <DetailList col="12 col-md-6">
               <DetailItem label="Kecamatan" value={kecamatan?.nama} />
               <DetailItem label="Kabupaten / Kota" value={kabupatenKota?.nama} />
               <DetailItem label="Provinsi" value={provinsi?.nama} />
               <DetailItem label="Jenis Tinggal" value={content?.jenis_tinggal?.nama} />
               <DetailItem label="Alat Transportasi" value={content?.alat_transportasi?.nama} />
            </DetailList>
         </Section>

         <FieldSeparator className="my-6" />

         <Section title="Kontak">
            <DetailList col="12 col-md-6">
               <DetailItem
                  label="Email"
                  value={
                     content?.email ? (
                        <a href={`mailto:${content.email}`} className="text-primary underline-offset-4 hover:underline">
                           {content.email}
                        </a>
                     ) : undefined
                  }
               />
            </DetailList>
            <DetailList col="12 col-md-6">
               <DetailItem label="Nomor HP" value={mono(content?.handphone)} />
               <DetailItem label="Telepon Rumah" value={mono(content?.telepon)} />
            </DetailList>
         </Section>

         <FieldSeparator className="my-6" />

         <Section title="Data Tambahan">
            <DetailList col="12 col-md-6">
               <DetailItem label="Penerima KPS" value={content?.penerima_kps ? enumToLabel(content.penerima_kps) : undefined} />
               <DetailItem label="Nomor KPS" value={mono(content?.nomor_kps)} />
               <DetailItem label="Berkebutuhan Khusus" value={content ? enumToLabel(content.kebutuhan_khusus) : undefined} />
               {content?.kebutuhan_khusus === iya_tidak.IYA && (
                  <DetailItem
                     label="Jenis Kebutuhan Khusus"
                     value={labelKebutuhanKhusus(content.kebutuhan_khusus_pendaftar) || undefined}
                  />
               )}
               <DetailItem label="Suku" value={content?.suku?.nama} />
            </DetailList>
            <DetailList col="12 col-md-6">
               <DetailItem
                  label="Jas Almamater"
                  value={content?.jas_almamater ? `${content.jas_almamater.kode} - ${content.jas_almamater.nama}` : undefined}
               />
               <DetailItem label="Tinggi Badan" value={content?.tinggi_badan ? `${Number(content.tinggi_badan)} cm` : undefined} />
               <DetailItem label="Berat Badan" value={content?.berat_badan ? `${Number(content.berat_badan)} kg` : undefined} />
            </DetailList>
         </Section>
      </>
   );
}
