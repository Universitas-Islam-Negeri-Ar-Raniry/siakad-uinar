import { withForm } from "@/hooks/form";
import { appFormsValuesDetail, endpoint } from "../../../../utils";
import { useState, type Dispatch, type SetStateAction } from "react";
import type { TahapAturanTugasAkhir } from "@/lib/types/tahap_aturan_tugas_akhir";
import { useGetQuery } from "@/hooks/use-get-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormsAddSyaratTugasAkhir } from "./forms-add";
import type { SyaratTugasAkhir as SyaratTugasAkhirProps } from "@/lib/types/syarat_tugas_akhir";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormsEditSyaratTugasAkhir } from "./forms-edit";
import { Skeleton } from "boneyard-js/react";

export const SyaratTugasAkhir = withForm({
   defaultValues: appFormsValuesDetail,
   props: {
      id_aturan_tugas_akhir: "" as string,
      openForms: false as boolean,
      setOpenForms: (() => undefined) as Dispatch<SetStateAction<boolean>>,
      detailID: "" as string,
      setDetailID: (() => undefined) as Dispatch<SetStateAction<string>>,
   },
   render: function Render({ form, id_aturan_tugas_akhir, openForms, setOpenForms, setDetailID, detailID }) {
      const [selectedIDTahapAturanTugasAkhir, setSelectedIDTahapAturanTugasAkhir] = useState<string>("");

      const { results: daftarDetailTahap, isLoading } = useGetQuery<TahapAturanTugasAkhir>({
         endpoint: `${endpoint}/detail-tahap`,
         usePagination: false,
         params: { id_aturan_tugas_akhir },
      });

      const idTahapAturanTugasAkhir = selectedIDTahapAturanTugasAkhir || daftarDetailTahap?.[0]?.id?.toString() || "";

      const { results: daftarSyaratTugasAkhir } = useGetQuery<SyaratTugasAkhirProps>({
         endpoint: `${endpoint}/syarat-tugas-akhir`,
         usePagination: false,
         params: {
            id_tahap_aturan_tugas_akhir: idTahapAturanTugasAkhir,
         },
         enabled: idTahapAturanTugasAkhir !== "",
      });

      const handleDelete = useDeleteMutation({
         url: `${endpoint}/syarat-tugas-akhir`,
         refetchQuery: [[`${endpoint}/syarat-tugas-akhir`]],
      });

      const defaultSelectedTabs = idTahapAturanTugasAkhir;

      return (
         <Skeleton loading={isLoading} name="perkuliahan_data_tugas_akhir_aturan_detail_component_syarat_tugas_akhir">
            <Tabs
               defaultValue={defaultSelectedTabs}
               orientation="vertical"
               className="mt-4"
               onValueChange={(key) => setSelectedIDTahapAturanTugasAkhir(key)}
            >
               <TabsList>
                  {daftarDetailTahap.map((item) => (
                     <TabsTrigger key={item?.id} value={String(item?.id)}>
                        {item?.tahap_tugas_akhir?.nama}
                     </TabsTrigger>
                  ))}
               </TabsList>
               {daftarDetailTahap.map((item) => (
                  <TabsContent key={item.id} className="p-2" value={String(item.id)}>
                     {openForms ? (
                        detailID ? (
                           <FormsEditSyaratTugasAkhir form={form} detailID={detailID} />
                        ) : (
                           <FormsAddSyaratTugasAkhir form={form} defaultSelectedTabs={defaultSelectedTabs} />
                        )
                     ) : (
                        <DataTable
                           usePagination={false}
                           total={daftarSyaratTugasAkhir.length ?? 0}
                           data={daftarSyaratTugasAkhir ?? []}
                           columns={columns((id: string) => handleDelete.mutate(id), setOpenForms, setDetailID)}
                        />
                     )}
                  </TabsContent>
               ))}
            </Tabs>
         </Skeleton>
      );
   },
});

const columns = (
   onDelete: (id: string) => void,
   setOpenForms: Dispatch<SetStateAction<boolean>>,
   setDetailID: Dispatch<SetStateAction<string>>,
) =>
   defineColumns<SyaratTugasAkhirProps>()([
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
                           setDetailID(id);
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
         header: "syarat",
         accessorKey: "referensi_tugas_akhir.nama",
      },
      {
         header: "keterangan",
         accessorKey: "keterangan",
      },
      {
         header: "upload berkas",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.upload_berkas} />;
         },
      },
      {
         header: "jumlah dokumen",
         meta: { className: "text-center" },
         accessorKey: "jumlah_dokumen",
      },
      {
         header: "aktif",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.aktif} />;
         },
      },
   ]);
