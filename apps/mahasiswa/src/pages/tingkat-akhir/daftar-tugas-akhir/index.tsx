import { DetailItem, DetailList } from "@/components/detail";
import { DetailSection } from "@/components/section-panel";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { formatTanggalID, isSafeUrl, joinNullable } from "@/lib/utils";
import { CalendarClock, GraduationCap, ListChecks, Users } from "lucide-react";
import { Fragment } from "react";
import { Halaman } from "../component/halaman";
import { RichText } from "../component/rich-text";
import { StatusBadge } from "../component/status-badge";
import { Bimbingan } from "./component/bimbingan";
import { DaftarTahap } from "./component/daftar-tahap";
import { JadwalSidang } from "./component/jadwal-sidang";
import { SyaratUjian } from "./component/syarat-ujian";
import { endpoint, type DaftarTugasAkhir } from "./utils";

const formatTanggal = (value?: Date) => formatTanggalID(value, "dd MMMM yyyy");

export default function Index() {
   const { content, isLoading, error, refetch } = useGetQueryDetail<DaftarTugasAkhir>({ endpoint, forceEnable: true });

   const daftar = content.tugas_akhir ?? [];

   return (
      <Halaman
         title="Daftar Tugas Akhir"
         description="Judul, tahap, dosen pembimbing, dan jadwal sidang tugas akhir Anda."
         isLoading={isLoading}
         error={error}
         onRetry={() => void refetch()}
         kosong={daftar.length === 0}
         judulKosong="Belum ada tugas akhir"
         keteranganKosong="Tugas akhir Anda belum tercatat. Data muncul setelah didaftarkan oleh program studi."
      >
         {daftar.map((item) => (
            <Fragment key={item.id}>
               <DetailSection
                  icon={GraduationCap}
                  title={item.jenis}
                  description={`Dimulai ${formatTanggal(item.tanggal_mulai)}.`}
                  badge={<StatusBadge status={item.status} />}
               >
                  <div className="row">
                     <DetailList>
                        <DetailItem label="Judul" value={<RichText html={item.judul} />} />
                        <DetailItem label="Judul (Inggris)" value={<RichText html={item.judul_en} />} />
                        <DetailItem label="Topik" value={item.topik} />
                        <DetailItem label="Topik (Inggris)" value={item.topik_en} />
                        <DetailItem label="Abstrak" value={<RichText html={item.abstrak} />} />
                     </DetailList>
                  </div>
                  <div className="row">
                     <DetailList col="6">
                        <DetailItem label="Tanggal Pengajuan" value={formatTanggal(item.tanggal_pengajuan)} />
                        <DetailItem label="Periode Mulai" value={item.periode_mulai.nama} />
                        <DetailItem label="Periode Selesai" value={item.periode_selesai?.nama} />
                        <DetailItem label="Tanggal Selesai" value={formatTanggal(item.tanggal_selesai)} />
                     </DetailList>
                     <DetailList col="6">
                        <DetailItem label="Nomor SK" value={item.nomor_sk} />
                        <DetailItem label="Tanggal SK" value={formatTanggal(item.tanggal_sk)} />
                        <DetailItem
                           label="Berkas Akhir"
                           value={
                              isSafeUrl(item.link_berkas_tugas_akhir) ? (
                                 <a
                                    href={item.link_berkas_tugas_akhir}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary underline underline-offset-4"
                                 >
                                    Lihat berkas
                                 </a>
                              ) : undefined
                           }
                        />
                     </DetailList>
                  </div>
               </DetailSection>
               <DetailSection icon={ListChecks} title="Tahap" description={`Tahap saat ini: ${item.tahap}.`}>
                  {item.daftar_tahap.length > 0 && <DaftarTahap tahap={item.daftar_tahap} />}
               </DetailSection>
               <SyaratUjian idTugasAkhir={item.id} />
               <DetailSection
                  icon={Users}
                  title="Dosen Pembimbing"
                  description={item.pembimbing.length > 0 ? "Pembimbing tugas akhir Anda." : "Dosen pembimbing belum ditetapkan."}
               >
                  {item.pembimbing.length > 0 && (
                     <div className="row">
                        <DetailList>
                           {item.pembimbing.map((dosen, index) => (
                              <DetailItem
                                 key={dosen.id}
                                 label={`Pembimbing ${dosen.pembimbing_ke ?? index + 1}`}
                                 value={joinNullable(dosen.nip, dosen.nama)}
                              />
                           ))}
                        </DetailList>
                     </div>
                  )}
               </DetailSection>
               <Bimbingan idTugasAkhir={item.id} />
               <DetailSection
                  icon={CalendarClock}
                  title="Jadwal Sidang"
                  description={item.jadwal_sidang.length > 0 ? "Waktu, tempat, dan dosen penguji." : "Jadwal sidang belum ditetapkan."}
               >
                  {item.jadwal_sidang.length > 0 && item.jadwal_sidang.map((jadwal) => <JadwalSidang key={jadwal.id} jadwal={jadwal} />)}
               </DetailSection>
            </Fragment>
         ))}
      </Halaman>
   );
}
