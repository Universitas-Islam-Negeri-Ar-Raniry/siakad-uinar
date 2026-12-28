import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { DetailSection } from "@/components/section-panel";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { AktivitasMbkm } from "@/lib/types/aktivitas_mbkm";
import { enumToLabel, formatTanggalID, isNotEmpty } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Building2, CalendarRange, ClipboardList } from "lucide-react";
import { useParams } from "react-router-dom";
import { endpoint } from "../../utils";

const formatTanggal = (value?: Date) => (value ? formatTanggalID(value, "dd MMMM yyyy") : undefined);

const isSafeUrl = (url?: string | null): url is string => {
   if (!url) return false;

   try {
      const { protocol } = new URL(url);
      return protocol === "http:" || protocol === "https:";
   } catch {
      return false;
   }
};

/** Teks dari API di-encode sebagai HTML entities; bisa berupa teks biasa atau HTML dari editor admin. */
const renderRichText = (value?: string) => {
   const html = sanitizeRichText(value);

   return html ? <div className="whitespace-pre-line" dangerouslySetInnerHTML={{ __html: html }} /> : undefined;
};

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<AktivitasMbkm | null>({ endpoint, id });

   return (
      <Skeleton loading={isLoading} name="kampus_merdeka_aktivitas_detail">
         <CardDetail title="Aktivitas MBKM" endpoint={endpoint}>
            {content && isNotEmpty(content) ? (
               <div className="space-y-4">
                  <DetailSection
                     icon={ClipboardList}
                     title="Data Aktivitas"
                     description="Periode, jenis, program, status, dan judul aktivitas."
                  >
                     <div className="row">
                        <DetailList col="6">
                           <DetailItem label="Periode" value={content.periode?.nama} />
                           <DetailItem label="Jenis Aktivitas" value={content.jenis_aktivitas_mahasiswa?.nama} />
                           <DetailItem label="Program MBKM" value={content.program_mbkm ? enumToLabel(content.program_mbkm) : undefined} />
                           <DetailItem label="Status" value={content.status_aktivitas_mbkm?.nama} />
                        </DetailList>
                        <DetailList col="6">
                           <DetailItem label="Judul" value={content.judul} />
                           <DetailItem label="Judul (Inggris)" value={content.judul_en} />
                        </DetailList>
                     </div>
                  </DetailSection>
                  <DetailSection
                     icon={Building2}
                     title="Instansi Tujuan"
                     description="Mitra tempat aktivitas dilaksanakan beserta posisi yang dituju."
                  >
                     <div className="row">
                        <DetailList col="12">
                           <DetailItem label="Instansi" value={content.instansi?.nama} />
                           <DetailItem label="Posisi Pekerjaan" value={content.posisi_pekerjaan_mitra?.posisi_pekerjaan?.nama} />
                        </DetailList>
                     </div>
                  </DetailSection>
                  <DetailSection
                     icon={CalendarRange}
                     title="Rincian Aktivitas"
                     description="Jadwal pelaksanaan, SK, dokumen pendukung, serta gambaran kegiatan."
                  >
                     <div className="row">
                        <DetailList col="6">
                           <DetailItem label="Tanggal Mulai" value={formatTanggal(content.tanggal_mulai)} />
                           <DetailItem label="Tanggal Selesai" value={formatTanggal(content.tanggal_selesai)} />
                        </DetailList>
                        {/* Nomor SK kosong selama pendaftaran belum diproses admin MBKM, jadi SK hanya ditampilkan bila sudah ada. */}
                        <DetailList col="6">
                           <DetailItem label="Nomor SK" value={content.nomor_sk} />
                           <DetailItem label="Tanggal SK" value={content.nomor_sk ? formatTanggal(content.tanggal_sk) : undefined} />
                        </DetailList>
                     </div>
                     <div className="row">
                        <DetailList col="12">
                           <DetailItem
                              label="File Pendukung"
                              value={
                                 isSafeUrl(content.link_file_pendukung) ? (
                                    <a
                                       href={content.link_file_pendukung}
                                       target="_blank"
                                       rel="noopener noreferrer"
                                       className="text-primary underline"
                                    >
                                       {content.file_pendukung || "Lihat file pendukung"}
                                    </a>
                                 ) : undefined
                              }
                           />
                           <DetailItem label="Deskripsi" value={renderRichText(content.deskripsi)} />
                           <DetailItem label="Capaian dan Materi" value={renderRichText(content.capaian_dan_materi)} />
                        </DetailList>
                     </div>
                  </DetailSection>
               </div>
            ) : (
               !isLoading && (
                  <Empty className="border border-dashed">
                     <EmptyHeader>
                        <EmptyTitle>Aktivitas tidak ditemukan</EmptyTitle>
                        <EmptyDescription>Aktivitas MBKM ini tidak tersedia atau bukan milik Anda.</EmptyDescription>
                     </EmptyHeader>
                  </Empty>
               )
            )}
         </CardDetail>
      </Skeleton>
   );
}
