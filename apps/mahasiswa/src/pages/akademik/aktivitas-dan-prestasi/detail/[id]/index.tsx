import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { DetailSection } from "@/components/section-panel";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { AktivitasPrestasi } from "@/lib/types/aktivitas_prestasi";
import { status_valid_aktivitas } from "@/lib/types/status_valid_aktivitas";
import { enumToLabel, formatTanggalID, isNotEmpty, joinNullable } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Award, BadgeCheck, ClipboardList, Edit, FileText, Users } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { StatusBadge } from "../../component/status-badge";
import { endpoint, isSafeUrl } from "../../utils";

const formatTanggal = (value?: Date) => (value ? formatTanggalID(value, "dd MMMM yyyy") : undefined);

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<AktivitasPrestasi | null>({ endpoint, id });

   const ditemukan = Boolean(content && isNotEmpty(content));
   const bisaDiubah = ditemukan && content?.valid !== status_valid_aktivitas.VALID;

   return (
      <Skeleton loading={isLoading} name="akademik_aktivitas_dan_prestasi_detail">
         <CardDetail
            title="Aktivitas & Prestasi"
            endpoint={endpoint}
            cardAction={
               bisaDiubah && (
                  <Button variant="outline" asChild>
                     <Link to={`${endpoint}/forms/${id}`}>
                        <Edit /> Ubah
                     </Link>
                  </Button>
               )
            }
         >
            {content && ditemukan ? (
               <div className="space-y-4">
                  <DetailSection
                     icon={BadgeCheck}
                     title="Status Validasi"
                     description="Hasil pemeriksaan admin kemahasiswaan atas aktivitas yang Anda ajukan."
                     badge={<StatusBadge valid={content.valid} />}
                  >
                     <div className="row">
                        <DetailList col="6">
                           <DetailItem label="Tanggal Pengajuan" value={formatTanggal(content.tanggal_pengajuan)} />
                           <DetailItem label="Poin" value={content.kelompok_aktivitas_mahasiswa?.poin?.toString()} />
                           <DetailItem
                              label="Tampil di SKPI"
                              value={content.tampil_di_skpi ? enumToLabel(content.tampil_di_skpi) : undefined}
                           />
                        </DetailList>
                        <DetailList col="6">
                           <DetailItem label="Keterangan" value={content.keterangan} />
                        </DetailList>
                     </div>
                  </DetailSection>
                  <DetailSection
                     icon={ClipboardList}
                     title="Data Aktivitas"
                     description="Kelompok, periode, jenis, dan nama aktivitas yang diikuti."
                  >
                     <div className="row">
                        <DetailList col="6">
                           <DetailItem
                              label="Jenis & Kelompok"
                              value={joinNullable(
                                 content.kelompok_aktivitas_mahasiswa?.jenis_aktivitas_mahasiswa?.nama,
                                 content.kelompok_aktivitas_mahasiswa?.nama,
                              )}
                           />
                           <DetailItem label="Periode" value={content.periode?.nama} />
                           <DetailItem label="Jenis Kegiatan" value={enumToLabel(content.jenis_kegiatan)} />
                        </DetailList>
                        <DetailList col="6">
                           <DetailItem label="Nama Aktivitas" value={content.nama_aktivitas} />
                           <DetailItem label="Nama (Inggris)" value={content.nama_aktivitas_en} />
                        </DetailList>
                     </div>
                  </DetailSection>
                  <DetailSection
                     icon={Award}
                     title="Prestasi & Pelaksanaan"
                     description="Tingkat, peringkat, peran, penyelenggara, dan jadwal aktivitas."
                  >
                     <div className="row">
                        <DetailList col="6">
                           <DetailItem label="Tingkat Prestasi" value={content.tingkat_prestasi?.nama} />
                           <DetailItem label="Peringkat" value={content.peringkat_aktivitas?.nama} />
                           <DetailItem label="Jabatan / Peran" value={content.jabatan} />
                        </DetailList>
                        <DetailList col="6">
                           <DetailItem label="Penyelenggara" value={content.penyelenggara} />
                           <DetailItem label="Lokasi" value={content.lokasi_aktivitas} />
                           <DetailItem
                              label="Pelaksanaan"
                              value={`${formatTanggal(content.tanggal_mulai) ?? "-"} s.d. ${formatTanggal(content.tanggal_selesai) ?? "-"}`}
                           />
                        </DetailList>
                     </div>
                  </DetailSection>
                  <DetailSection
                     icon={FileText}
                     title="Dokumen Pendukung"
                     description="Bukti aktivitas berupa sertifikat, SK, atau surat tugas."
                  >
                     <div className="row">
                        <DetailList col="6">
                           <DetailItem label="Jenis Dokumen" value={content.jenis_dokumen_pendukung?.nama} />
                           <DetailItem
                              label="Dokumen"
                              value={
                                 isSafeUrl(content.link_dokumen_pendukung) ? (
                                    <a
                                       href={content.link_dokumen_pendukung}
                                       target="_blank"
                                       rel="noopener noreferrer"
                                       className="text-primary underline underline-offset-4"
                                    >
                                       {content.nama_dokumen_pendukung || "Lihat dokumen"}
                                    </a>
                                 ) : undefined
                              }
                           />
                        </DetailList>
                        <DetailList col="6">
                           <DetailItem label="Nomor SK" value={content.nomor_sk} />
                           <DetailItem label="Tanggal SK" value={formatTanggal(content.tanggal_sk)} />
                        </DetailList>
                     </div>
                  </DetailSection>
                  {/* Penanggung jawab diisi oleh admin, jadi bagian ini hanya muncul bila sudah ada. */}
                  {content.penanggung_jawab_aktivitas?.length > 0 && (
                     <DetailSection
                        icon={Users}
                        title="Penanggung Jawab"
                        description="Dosen atau pihak yang bertanggung jawab atas aktivitas."
                     >
                        <div className="row">
                           <DetailList col="12">
                              {content.penanggung_jawab_aktivitas.map((item, index) => (
                                 <DetailItem
                                    key={item.id ?? index}
                                    label={`Penanggung Jawab ${index + 1}`}
                                    value={joinNullable(item.nip, item.nama)}
                                 />
                              ))}
                           </DetailList>
                        </div>
                     </DetailSection>
                  )}
               </div>
            ) : (
               !isLoading && (
                  <Empty className="border border-dashed">
                     <EmptyHeader>
                        <EmptyTitle>Aktivitas tidak ditemukan</EmptyTitle>
                        <EmptyDescription>Aktivitas dan prestasi ini tidak tersedia atau bukan milik Anda.</EmptyDescription>
                     </EmptyHeader>
                  </Empty>
               )
            )}
         </CardDetail>
      </Skeleton>
   );
}
