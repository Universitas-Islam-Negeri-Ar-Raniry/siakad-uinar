import CardDetail from "@/components/card-detail";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { lazy } from "react";
import { useParams } from "react-router-dom";
import { endpoint } from "../../utils";

const FormUbah = lazy(() => import("./component/form-ubah"));

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<Partial<ProposalTugasAkhir>>({ endpoint, id });

   return (
      <Skeleton loading={isLoading} name="perkuliahan_proposal_tugas_akhir_daftar_forms">
         {content.id ? (
            <BoneSuspense name="perkuliahan_proposal_tugas_akhir_daftar_forms">
               <FormUbah key={content.id} content={content as ProposalTugasAkhir} />
            </BoneSuspense>
         ) : (
            <CardDetail title="Proposal Tugas Akhir" endpoint={endpoint}>
               <Empty>
                  <EmptyHeader>
                     <EmptyTitle>Proposal tidak ditemukan</EmptyTitle>
                     <EmptyDescription>Proposal ini mungkin sudah dihapus. Muat ulang halaman atau kembali ke daftar.</EmptyDescription>
                  </EmptyHeader>
               </Empty>
            </CardDetail>
         )}
      </Skeleton>
   );
}
