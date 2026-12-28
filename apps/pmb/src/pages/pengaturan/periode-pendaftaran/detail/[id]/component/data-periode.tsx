import { DetailItem, DetailList } from "@/components/detail";
import { StatusBadge } from "@/components/status-badge";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { cn, enumToLabel, formatTanggalID } from "@/lib/utils";
import { Check, Minus } from "lucide-react";
import { opsiPendaftaranFields } from "../../../utils";
import type { TabProps } from "./shared";

const formatTanggal = (value?: Date | string) => formatTanggalID(value, "dd MMMM yyyy");

/** Contoh: jenjang "S2", keterangan "Magister" → "Magister (S2)". */
const formatJenjang = (tingkat: { jenjang: string; keterangan: string | null } | null | undefined) => {
   if (!tingkat) return undefined;
   return tingkat.keterangan ? `${tingkat.keterangan} (${tingkat.jenjang})` : tingkat.jenjang;
};

/** Contoh: prefiks "PMB25", jumlah 4 → "PMB25****". */
const formatKodePendaftar = (content: TabProps["content"]) => {
   const prefiks = content?.prefik_kode_pendaftar ?? "";
   const jumlah = Number(content?.jumlah_kode_pendaftar ?? 0);
   const hasil = prefiks + "*".repeat(Number.isInteger(jumlah) && jumlah > 0 ? jumlah : 0);
   return hasil || undefined;
};

function InformasiPeriode({ content }: TabProps) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row gap-y-1">
               <DetailList col="12 col-md-6">
                  <DetailItem label="Periode" value={content?.periode?.nama} />
                  <DetailItem label="Gelombang" value={content?.gelombang?.nama} />
                  <DetailItem label="Jalur" value={content?.jalur_pendaftaran?.nama} />
                  <DetailItem label="Sistem Kuliah" value={content?.sistem_kuliah?.nama} />
               </DetailList>
               <DetailList col="12 col-md-6">
                  <DetailItem label="Jenis Pendaftaran" value={content?.jalur_pendaftaran?.jenis_pendaftaran?.nama} />
                  <DetailItem label="Jenjang Pendidikan" value={formatJenjang(content?.tingkat_pend)} />
                  <DetailItem
                     label="Proses Seleksi"
                     value={
                        content?.proses_seleksi
                           ? content.proses_seleksi === "ODS"
                              ? "ODS"
                              : enumToLabel(content.proses_seleksi)
                           : undefined
                     }
                  />
                  <DetailItem label="Status" value={content?.status ? <StatusBadge status={content.status} /> : undefined} />
                  <DetailItem label="Format Kode Pendaftar" value={formatKodePendaftar(content)} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}

function Jadwal({ content }: TabProps) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row gap-y-1">
               <DetailList col="12 col-md-6">
                  <DetailItem label="Mulai Pendaftaran" value={formatTanggal(content?.tanggal_mulai)} />
                  <DetailItem label="Berakhir Pendaftaran" value={formatTanggal(content?.tanggal_berakhir)} />
                  <DetailItem label="Akhir Finalisasi" value={formatTanggal(content?.tanggal_akhir_finalisasi)} />
               </DetailList>
               <DetailList col="12 col-md-6">
                  <DetailItem label="Awal Daftar Ulang" value={formatTanggal(content?.tanggal_awal_daftar_ulang)} />
                  <DetailItem label="Akhir Daftar Ulang" value={formatTanggal(content?.tanggal_akhir_daftar_ulang)} />
                  <DetailItem label="Batas Perbaikan Berkas" value={formatTanggal(content?.tanggal_akhir_perbaikan_berkas)} />
                  <DetailItem label="Tanggal Pengumuman" value={formatTanggal(content?.tanggal_pengumuman)} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}

function OpsiPendaftaran({ content }: TabProps) {
   return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
         {opsiPendaftaranFields.map((opsi) => {
            const aktif = content?.[opsi.name] === iya_tidak.IYA;
            return (
               <div
                  key={opsi.name}
                  className={cn("flex items-start gap-3 rounded-lg border border-border p-3", aktif && "border-primary bg-primary/5")}
               >
                  <span
                     className={cn(
                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                        aktif ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                     )}
                  >
                     {aktif ? <Check className="size-3.5 stroke-3" /> : <Minus className="size-3.5" />}
                  </span>
                  <span className="min-w-0">
                     <span className="block text-sm font-medium">{opsi.label}</span>
                     <span className="block text-xs text-muted-foreground">{opsi.keterangan}</span>
                  </span>
               </div>
            );
         })}
      </div>
   );
}

/** Tab "Data Periode": informasi utama, lalu sub-tab Jadwal dan Opsi Pendaftaran. */
export default function DataPeriode({ content }: TabProps) {
   return (
      <div className="space-y-6">
         <InformasiPeriode content={content} />
         <Tabs defaultValue="jadwal">
            <TabsList>
               <TabsTrigger value="jadwal">Jadwal</TabsTrigger>
               <TabsTrigger value="opsi-pendaftaran">Opsi Pendaftaran</TabsTrigger>
            </TabsList>
            <TabsContent value="jadwal" className="pt-2">
               <Jadwal content={content} />
            </TabsContent>
            <TabsContent value="opsi-pendaftaran" className="pt-2">
               <OpsiPendaftaran content={content} />
            </TabsContent>
         </Tabs>
      </div>
   );
}
