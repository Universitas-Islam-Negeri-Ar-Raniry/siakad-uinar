import { DetailItem, DetailList } from "@/components/detail";
import { DetailSection } from "@/components/section-panel";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { FileText, Users } from "lucide-react";
import { Halaman } from "../component/halaman";
import { RichText } from "../component/rich-text";
import { StatusBadge } from "../component/status-badge";
import { endpoint, type DaftarProposal } from "./utils";

export default function Index() {
   const { content, isLoading, error, refetch } = useGetQueryDetail<DaftarProposal>({ endpoint, forceEnable: true });

   const proposal = content.proposal;

   return (
      <Halaman
         title="Daftar Proposal"
         description="Proposal tugas akhir Anda beserta status dan dosen pembimbingnya."
         isLoading={isLoading}
         error={error}
         onRetry={() => void refetch()}
         kosong={!proposal}
         judulKosong="Belum ada proposal"
         keteranganKosong="Proposal tugas akhir Anda belum tercatat. Hubungi program studi bila Anda sudah mengajukannya."
      >
         {proposal && (
            <>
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
