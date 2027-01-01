import type { SyaratProposal } from "@/lib/types/syarat_proposal";
import { withForm } from "@/hooks/form";
import { appFormValues, endpoint, type ContentOptions } from "../../../../utils";
import { lazy, Suspense, useState } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { refetchByMatcher } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/data-table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2Icon, Edit } from "lucide-react";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Skeleton } from "boneyard-js/react";

const columns = (onDelete: (id: string) => void, setOpenForms: (val: boolean) => void, setIDEdit: (id: string) => void) =>
   defineColumns<SyaratProposal>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return (
               <DataTableAction
                  url={endpoint}
                  id={id}
                  useDetail={false}
                  onDelete={onDelete}
                  customEditButton={
                     <Button
                        className="h-6"
                        variant="outline"
                        onClick={() => {
                           setOpenForms(true);
                           setIDEdit(id);
                        }}
                     >
                        <Edit />
                     </Button>
                  }
               />
            );
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "nama syarat",
         accessorKey: "referensi_tugas_akhir.nama",
      },
      {
         header: "keterangan",
         accessorKey: "keterangan",
      },
      {
         header: "dokumen",
         accessorKey: "jumlah_dokumen",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "berkas",
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.upload_berkas} />;
         },
         meta: {
            className: "text-center",
         },
      },
      {
         header: "aktif",
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.aktif} />;
         },
         meta: {
            className: "text-center",
         },
      },
   ]);

const FormsSyaratProposal = lazy(() =>
   import("./forms").then((module) => ({
      default: module.FormsSyaratProposal,
   })),
);
const FormsEditSyaratProposal = lazy(() =>
   import("./edit-forms").then((module) => ({
      default: module.FormsEditSyaratProposal,
   })),
);

export const SyaratProposalIndex = withForm({
   defaultValues: appFormValues,
   props: {
      id_aturan_proposal: "" as string,
      IDEdit: "" as string,
      openForms: false as boolean,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      setOpenForms: (_val: boolean) => {},
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      setIDEdit: (_id: string) => {},
   },
   render: function Render({ form, id_aturan_proposal, setOpenForms, openForms, setIDEdit, IDEdit }) {
      const [tabActive, setTabActive] = useState<string>("");

      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
         endpoint,
         id: "syarat-proposal-options",
         params: { id_aturan_proposal },
      });

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<SyaratProposal[]>({
         endpoint,
         id: "syarat-proposal",
         params: { id_aturan_proposal },
      });

      const handleDelete = useDeleteMutation({
         url: `${endpoint}/syarat-proposal`,
         params: { id_aturan_proposal },
         onSuccessCallback: (res) => {
            const { success } = res;
            if (success) {
               refetchByMatcher(`${endpoint}/syarat-proposal`);
            }
         },
      });

      // Isi tetap dirender saat data masih dimuat, ketika hasil query belum berupa larik.
      const daftarSyarat = Array.isArray(contentDetail) ? contentDetail : [];
      const defaultTab = String(contentOptions?.tahap_aturan_proposal?.[0]?.id);
      const currentTab = tabActive || defaultTab;

      return (
         <Skeleton
            loading={isLoadingOptions || isLoadingDetail}
            className="mt-4"
            name="perkuliahan_proposal_tugas_akhir_aturan_detail_syarat_proposal"
         >
            {contentOptions?.tahap_aturan_proposal?.length ? (
               <Tabs defaultValue={currentTab} className="mt-4" orientation="vertical" onValueChange={(key) => setTabActive(String(key))}>
                  <TabsList>
                     {contentOptions.tahap_aturan_proposal?.map((item) => (
                        <TabsTrigger value={String(item.id)} key={item.id}>
                           {item.tahap_proposal.nama}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  {contentOptions?.tahap_aturan_proposal?.map((item) => {
                     return (
                        <TabsContent value={String(item.id)} key={item.id} className="p-2">
                           {openForms ? (
                              <Suspense>
                                 {IDEdit ? (
                                    <FormsEditSyaratProposal form={form} id_aturan_proposal={id_aturan_proposal} IDEdit={IDEdit} />
                                 ) : (
                                    <FormsSyaratProposal
                                       form={form}
                                       id_aturan_proposal={id_aturan_proposal}
                                       id_tahap_aturan_proposal={currentTab}
                                    />
                                 )}
                              </Suspense>
                           ) : (
                              <DataTable
                                 usePagination={false}
                                 columns={columns((id: string) => handleDelete.mutate(id), setOpenForms, setIDEdit)}
                                 data={daftarSyarat.filter((e) => String(e.id_tahap_aturan_proposal) === currentTab)}
                              />
                           )}
                        </TabsContent>
                     );
                  })}
               </Tabs>
            ) : (
               <Alert className="w-full mt-2">
                  <CheckCircle2Icon />
                  <AlertTitle>Informasi</AlertTitle>
                  <AlertDescription>
                     Silahkan tentukan detail tahap terlebih dahulu untuk dapat menambahkan syarat proposal.
                  </AlertDescription>
               </Alert>
            )}
         </Skeleton>
      );
   },
});
