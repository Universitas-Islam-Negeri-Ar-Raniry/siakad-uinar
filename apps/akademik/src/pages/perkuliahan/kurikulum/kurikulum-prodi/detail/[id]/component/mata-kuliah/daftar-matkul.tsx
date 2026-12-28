import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { KurikulumProdi } from "@/lib/types/kurikulum_prodi";
import { endpoint } from "../../utils";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import type { MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";
import { Badge } from "@/components/ui/badge";
import { enumToLabel } from "@/lib/utils";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { MatakuliahPrasyarat } from "@/lib/types/matakuliah_prasyarat";
import { DetailItem, DetailList } from "@/lib/detail";

const columnsPrasyarat = defineColumns<MatakuliahPrasyarat>()([
   {
      header: "no",
      cell: ({ row }) => row.index + 1,
      meta: {
         className: "text-center w-15",
      },
   },
   {
      header: "kode",
      accessorKey: "matakuliah_kurikulum.matakuliah.kode",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "mata kuliah",
      accessorKey: "matakuliah_kurikulum.matakuliah.nama",
   },
   {
      header: "sks",
      accessorKey: "matakuliah_kurikulum.matakuliah.sks",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "semester",
      accessorKey: "matakuliah_kurikulum.semester",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "jenis prasyarat",
      accessorKey: "jenis_syarat_matkul_prasyarat.nama",
   },
   {
      header: "nilai min",
      accessorKey: "matakuliah_kurikulum.skala_nilai.grade",
      meta: {
         className: "text-center",
      },
   },
]);

const columns = (
   onDelete: (id: string) => void,
   setOpenDetail: (status: boolean) => void,
   setIDMatakuliahKurikulum: (id: string) => void,
) =>
   defineColumns<MatakuliahKurikulum>()([
      {
         header: "no",
         cell: ({ row }) => row.index + 1,
         meta: {
            className: "text-center w-15",
         },
      },
      {
         header: "kode",
         accessorKey: "matakuliah.kode",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "mata kuliah",
         accessorKey: "matakuliah.nama",
      },
      {
         header: "sks",
         accessorKey: "matakuliah.sks",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "status",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  <Badge variant={original.status === "WAJIB" ? "default" : "outline"}>{enumToLabel(original.status)}</Badge>
                  {original.is_paket === "IYA" && <Badge className="bg-cyan-600 text-white">Paket</Badge>}
               </>
            );
         },
         meta: {
            className: "text-center",
         },
      },
      {
         header: "nilai min.",
         accessorKey: "skala_nilai.grade",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "prasyarat",
         cell: ({ row }) => {
            const { original } = row;

            if (original.parent_prasyarat) {
               return (
                  <Dialog>
                     <DialogTrigger asChild>
                        <Button variant="link" className="m-0 p-0 h-6">
                           {original.parent_prasyarat.matakuliah_prasyarat?.length} mata kuliah
                        </Button>
                     </DialogTrigger>
                     <DialogContent className="max-w-6xl">
                        <DialogHeader>
                           <DialogTitle>Daftar Prasyarat Mata Kuliah</DialogTitle>
                           <DialogDescription>
                              Berikut adalah daftar mata kuliah yang harus dipenuhi sebagai prasyarat sebelum mengambil mata kuliah ini.
                           </DialogDescription>
                        </DialogHeader>
                        <div className="row">
                           <DetailList col="12">
                              <DetailItem label="Kode" value={original.matakuliah.kode} />
                              <DetailItem label="Mata Kuliah" value={original.matakuliah.nama} />
                              <DetailItem label="Nilai Minimum Lulus" value={original.skala_nilai.grade} />
                              <DetailItem label="Semester" value={original.semester} />
                           </DetailList>
                        </div>
                        <DataTable
                           usePagination={false}
                           columns={columnsPrasyarat}
                           data={original.parent_prasyarat.matakuliah_prasyarat ?? []}
                        />
                     </DialogContent>
                  </Dialog>
               );
            }
         },
         meta: {
            className: "text-center",
         },
      },
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original?.id);

            return (
               <DataTableAction
                  id={id}
                  onDelete={onDelete}
                  useEdit={false}
                  customDetailButton={
                     <Button
                        className="h-6"
                        variant="outline"
                        onClick={() => {
                           setOpenDetail(true);
                           setIDMatakuliahKurikulum(id);
                        }}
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
   ]);

export default function DaftarMatkul({
   content,
   setOpenDetail,
   setIDMatakuliahKurikulum,
}: {
   content: KurikulumProdi;
   setOpenDetail: (status: boolean) => void;
   setIDMatakuliahKurikulum: (id: string) => void;
}) {
   const { id_program_studi, id } = content;

   const { content: contentDetail, isLoading } = useGetQueryDetail<
      {
         semester: number;
         items: MatakuliahKurikulum[];
      }[]
   >({
      endpoint,
      id: "matakuliah-kurikulum",
      params: {
         id_kurikulum_prodi: String(id),
         id_program_studi: String(id_program_studi),
      },
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/matakuliah-kurikulum`,
      refetchQuery: [[`${endpoint}/matakuliah-kurikulum`]],
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return contentDetail.map((kur) => (
      <FieldSet className="mt-4" key={kur.semester}>
         <FieldLegend>Semester {kur.semester}</FieldLegend>
         <FieldGroup className="gap-3">
            <DataTable
               usePagination={false}
               total={kur?.items?.length ?? 0}
               columns={columns((id: string) => handleDelete.mutate(id), setOpenDetail, setIDMatakuliahKurikulum)}
               data={kur?.items ?? []}
            />
         </FieldGroup>
      </FieldSet>
   ));
}
