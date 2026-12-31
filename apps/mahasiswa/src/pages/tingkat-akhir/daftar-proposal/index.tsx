import { DetailItem, DetailList } from "@/components/detail";
import { DetailSection } from "@/components/section-panel";
import { Button } from "@/components/ui/button";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { FilePlus, FileText, MessageSquareWarning, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Halaman } from "../component/halaman";
import { RichText } from "../component/rich-text";
import { StatusBadge } from "../component/status-badge";
import { endpoint, type DaftarProposal } from "./utils";

const labelAksi = { REVISI: "Perbaiki Proposal", DITOLAK: "Ajukan Ulang" } as Record<string, string>;

export default function Index() {
   const { content, isLoading, error, refetch } = useGetQueryDetail<DaftarProposal>({ endpoint, forceEnable: true });

   const { proposal, pengajuan } = content;
   const catatan = proposal?.status === "REVISI" || proposal?.status === "DITOLAK" ? proposal.catatan : null;

   return (
      <Halaman
         title="Daftar Proposal"
         description="Proposal tugas akhir Anda beserta status dan dosen pembimbingnya."
         isLoading={isLoading}
         error={error}
         onRetry={() => void refetch()}
         kosong={!proposal}
         judulKosong="Belum ada proposal"
         keteranganKosong={
            pengajuan?.alasan ??
            `Anda sudah bisa mengajukan proposal: SKS lulus Anda ${pengajuan?.sks_lulus ?? 0} dari syarat minimal ${pengajuan?.minimal_sks_lulus ?? 0}.`
         }
         aksi={
            pengajuan?.boleh && (
               <Button asChild>
                  <Link to={`${endpoint}/forms`}>
                     <FilePlus /> {labelAksi[proposal?.status ?? ""] ?? "Ajukan Proposal"}
                  </Link>
               </Button>
            )
         }
      >
         {proposal && (
            <>
               {catatan && (
                  <DetailSection
                     icon={MessageSquareWarning}
                     title="Catatan Program Studi"
                     description={
                        proposal.status === "REVISI"
                           ? "Perbaiki proposal sesuai catatan ini, lalu kirim kembali."
                           : "Alasan proposal ini ditolak."
                     }
                  >
                     <p className="text-sm whitespace-pre-line wrap-anywhere">{catatan}</p>
                  </DetailSection>
               )}
               {/* Alasan hanya relevan di sini bila pengajuan ulang tertahan, misalnya karena SKS kurang. */}
               {proposal.status === "DITOLAK" && pengajuan?.alasan && (
                  <p className="text-muted-foreground text-sm">Belum bisa mengajukan ulang. {pengajuan.alasan}</p>
               )}
               <DetailSection
                  icon={FileText}
                  title="Data Proposal"
                  description={`Diajukan ${formatTanggalID(proposal.tanggal_pengajuan, "dd MMMM yyyy")}.`}
                  badge={<StatusBadge status={proposal.status} />}
               >
                  <div className="row">
                     <DetailList>
                        <DetailItem label="Judul" value={proposal.judul} />
                        <DetailItem label="Judul (Inggris)" value={proposal.judul_en} />
                        <DetailItem label="Topik" value={proposal.topik} />
                        <DetailItem label="Topik (Inggris)" value={proposal.topik_en} />
                        <DetailItem label="Abstrak" value={<RichText html={proposal.abstrak} />} />
                     </DetailList>
                  </div>
               </DetailSection>
               <DetailSection
                  icon={Users}
                  title="Dosen Pembimbing"
                  description={
                     proposal.pembimbing_proposal.length > 0 ? "Pembimbing proposal Anda." : "Pembimbing proposal belum ditetapkan."
                  }
               >
                  {proposal.pembimbing_proposal.length > 0 && (
                     <div className="row">
                        <DetailList>
                           {proposal.pembimbing_proposal.map((item) => (
                              <DetailItem
                                 key={item.id}
                                 label={`Pembimbing ${item.pembiming_ke}`}
                                 value={joinNullable(item.nip_dosen, item.nama_dosen)}
                              />
                           ))}
                        </DetailList>
                     </div>
                  )}
               </DetailSection>
            </>
         )}
      </Halaman>
   );
}
