import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint, type ProposalTugasAkhirDetailProps } from "../../../../utils";
import type { AturanProposal } from "@/lib/types/aturan_proposal";
import { DataTable } from "@/components/data-table";
import type { SyaratProposal } from "@/lib/types/syarat_proposal";
import { defineColumns } from "@/lib/define-columns";
import { Skeleton } from "boneyard-js/react";

const columns = defineColumns<SyaratProposal>()([
   {
      header: "syarat ujian",
      accessorKey: "referensi_tugas_akhir.nama",
   },
   {
      header: "keterangan",
      accessorKey: "keterangan",
   },
   {
      header: "dokumen",
      meta: {
         tooltip: "Dokumen yang diupload mahasiswa",
         className: "text-center",
      },
   },
   {
      header: "validasi",
      meta: {
         tooltip: "Tanggal validasi",
         className: "text-center",
      },
   },
]);

export default function Index({ content }: { content: ProposalTugasAkhirDetailProps }) {
   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<AturanProposal>({
      endpoint,
      id: "syarat-ujian",
      params: {
         id_program_studi: String(content.riwayat_pendidikan.program_studi.id),
         id_jenis_aktivitas_mahasiswa: String(
            content.riwayat_pendidikan.program_studi.informasi_akademik_program_studi?.jenis_aktivitas_mahasiswa?.id,
         ),
      },
   });

   return (
      <Skeleton loading={isLoadingDetail} className="mt-4" name="data_table">
         {contentDetail?.tahap_aturan_proposal?.map((item) => {
            return (
               <FieldSet className="mt-2" key={item.id}>
                  <FieldLegend>{item.tahap_proposal.nama}</FieldLegend>
                  <FieldGroup className="gap-3">
                     <DataTable
                        total={contentDetail.syarat_proposal?.filter((e) => e.id_tahap_aturan_proposal === item.id)?.length ?? 0}
                        usePagination={false}
                        data={contentDetail.syarat_proposal.filter((e) => e.id_tahap_aturan_proposal === item.id)}
                        columns={columns}
                     />
                  </FieldGroup>
               </FieldSet>
            );
         }) ?? []}
      </Skeleton>
   );
}
