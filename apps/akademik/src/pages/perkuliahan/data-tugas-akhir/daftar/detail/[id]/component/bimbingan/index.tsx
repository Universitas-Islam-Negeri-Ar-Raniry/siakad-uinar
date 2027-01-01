import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useIsOperator } from "@/lib/akses-operator";
import { defineColumns } from "@/lib/define-columns";
import type { KonsultasiBimbinganTa } from "@/lib/types/konsultasi_bimbingan_ta";
import { endpoint } from "../../../../utils";
import { useGetQuery } from "@/hooks/use-get-query";
import { useState, type Dispatch, type SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Eye } from "lucide-react";
import { Skeleton } from "boneyard-js/react";
import { decode } from "html-entities";
import { DialogKeputusan, TombolKeputusan, type TujuanKeputusan } from "../keputusan";
import { keputusanDilihat } from "../../../../syarat";
import StatusPeriksaBadge from "../status-periksa";
import { formatTanggalID } from "@/lib/utils";

export default function Bimbingan({
   id_tugas_akhir,
   setOpenForms,
   setDetailID,
   setOpenDetail,
}: {
   id_tugas_akhir: string;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
   setOpenDetail: Dispatch<SetStateAction<boolean>>;
   setDetailID: Dispatch<SetStateAction<string>>;
}) {
   const { results, isLoading } = useGetQuery<KonsultasiBimbinganTa>({
      endpoint: `${endpoint}/bimbingan`,
      params: { id_tugas_akhir },
      usePagination: false,
   });

   const isOperator = useIsOperator();
   const [tujuan, setTujuan] = useState<TujuanKeputusan>();

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/bimbingan`,
      refetchQuery: [[`${endpoint}/bimbingan`]],
   });

   return (
      <>
         <Skeleton loading={isLoading} name="data_table">
            <DataTable
               className="mt-4"
               total={results.length}
               usePagination={false}
               columns={columns((id: string) => handleDelete.mutate(id), setOpenForms, setOpenDetail, setDetailID, setTujuan, isOperator)}
               data={results}
            />
         </Skeleton>
         {tujuan && <DialogKeputusan tujuan={tujuan} onClose={() => setTujuan(undefined)} />}
      </>
   );
}

const columns = (
   onDelete: (id: string) => void,
   setOpenForms: Dispatch<SetStateAction<boolean>>,
   setOpenDetail: Dispatch<SetStateAction<boolean>>,
   setDetailID: Dispatch<SetStateAction<string>>,
   onPutuskan: (tujuan: TujuanKeputusan) => void,
   isOperator: boolean,
) =>
   defineColumns<KonsultasiBimbinganTa>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return (
               <DataTableAction
                  id={id}
                  onDelete={onDelete}
                  useEdit={!isOperator}
                  useDelete={!isOperator}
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
                  customDetailButton={
                     <Button
                        className="h-6"
                        onClick={() => {
                           setOpenDetail(true);
                           setDetailID(id);
                        }}
                        variant="outline"
                     >
                        <Eye />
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
         header: "tanggal",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original?.tanggal_bimbingan);
         },
      },
      {
         header: "dosen pembimbing",
         accessorFn: (row) => {
            return [row?.dosen_pembimbing_ta?.nip, row?.dosen_pembimbing_ta?.nama].filter(Boolean).join(" - ");
         },
      },
      {
         header: "topik",
         cell: ({ row }) => decode(row.original.topik),
      },
      {
         header: "status",
         cell: ({ row }) => {
            const { disetujui, catatan } = row.original;
            return <StatusPeriksaBadge nilai={disetujui} catatan={catatan} labelSetuju="Disetujui" labelTolak="Ditolak" />;
         },
      },
      {
         header: "pemeriksaan",
         meta: { className: "text-center w-24" },
         cell: ({ row }) => {
            const { id, topik, disetujui, catatan } = row.original;

            return (
               <TombolKeputusan
                  nilai={disetujui}
                  catatan={catatan}
                  onPilih={(keputusan) =>
                     onPutuskan({
                        keputusan,
                        nama: decode(topik),
                        url: `${endpoint}/bimbingan/keputusan/${id}`,
                        sebelumnya: keputusanDilihat(disetujui, catatan),
                        refetch: [`${endpoint}/bimbingan`, `${endpoint}/bimbingan/${id}`],
                     })
                  }
               />
            );
         },
      },
   ]);
