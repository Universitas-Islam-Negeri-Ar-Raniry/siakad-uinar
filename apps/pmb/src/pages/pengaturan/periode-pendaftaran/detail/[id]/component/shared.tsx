import { DetailItem, DetailList } from "@/components/detail";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { formatTanggalID } from "@/lib/utils";
import { Construction, ListChecks } from "lucide-react";
import type { ReactNode } from "react";
import type { PeriodePendaftaranRow } from "../../../utils";

/** Props bersama tiap tab detail. */
export type TabProps = { content?: PeriodePendaftaranRow };

/** Kode + nama master relasi; tanda "-" bila relasi sudah tidak ada. */
export function KodeNama({ value }: { value: { kode: string; nama: string } | null }) {
   if (!value) return <span className="text-muted-foreground">-</span>;

   return (
      <div className="min-w-0">
         <div className="font-medium">{value.nama}</div>
         <div className="text-xs text-muted-foreground">{value.kode}</div>
      </div>
   );
}

/** Kotak kosong untuk tabel relasi yang belum memiliki data. */
export function EmptyRelasi({ title }: { title: string }) {
   return (
      <Empty className="border border-dashed">
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <ListChecks />
            </EmptyMedia>
            <EmptyTitle>{title}</EmptyTitle>
            <EmptyDescription>Tambahkan melalui halaman ubah.</EmptyDescription>
         </EmptyHeader>
      </Empty>
   );
}

/** Isi sementara untuk tab yang datanya belum tersedia. */
export function BelumTersedia({ title }: { title: string }) {
   return (
      <Section title={title}>
         <Empty className="border border-dashed">
            <EmptyHeader>
               <EmptyMedia variant="icon">
                  <Construction />
               </EmptyMedia>
               <EmptyTitle>{title} belum tersedia</EmptyTitle>
               <EmptyDescription>Pengaturan {title.toLowerCase()} untuk periode pendaftaran ini sedang disiapkan.</EmptyDescription>
            </EmptyHeader>
         </Empty>
      </Section>
   );
}

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
   return (
      <FieldSet>
         <div className="space-y-1">
            <FieldLegend>{title}</FieldLegend>
            {description && <FieldDescription>{description}</FieldDescription>}
         </div>
         {children}
      </FieldSet>
   );
}

/** Ringkasan periode di atas tabel relasi, agar konteks periode tetap terlihat di tiap tab. */
export function RingkasanPeriode({ content }: TabProps) {
   return (
      <div className="rounded-r-md border-l-4 border-primary/30 bg-primary/5 px-4 py-3">
         <div className="row gap-y-1">
            <DetailList col="12 col-md-6">
               <DetailItem label="Periode" value={content?.periode?.nama} />
               <DetailItem label="Jalur Pendaftaran" value={content?.jalur_pendaftaran?.nama} />
               <DetailItem label="Tanggal Awal" value={formatTanggalID(content?.tanggal_mulai, "d MMMM yyyy")} />
            </DetailList>
            <DetailList col="12 col-md-6">
               <DetailItem label="Gelombang" value={content?.gelombang?.nama} />
               <DetailItem label="Sistem Kuliah" value={content?.sistem_kuliah?.nama} />
               <DetailItem label="Tanggal Akhir" value={formatTanggalID(content?.tanggal_berakhir, "d MMMM yyyy")} />
            </DetailList>
         </div>
      </div>
   );
}
