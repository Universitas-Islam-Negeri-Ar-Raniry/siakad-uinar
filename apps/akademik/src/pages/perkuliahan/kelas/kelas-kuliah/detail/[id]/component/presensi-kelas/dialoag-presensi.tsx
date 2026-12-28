import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
   Dialog,
   DialogClose,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
   DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { withForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import type { KrsDetail } from "@/lib/types/krs_detail";
import { status_presensi } from "@/lib/types/status_presensi";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { Save, Users2, X } from "lucide-react";

export const DialoadPresensi = withForm({
   defaultValues: {
      id_kelas_kuliah_jadwal: "",
      status: {} as Record<string, string>,
   },
   props: {
      original: {} as KelasKuliahJadwal,
      isPending: false as boolean,
      id_kelas_kuliah_jadwal: "" as string,
   },
   render: function Render({ original, form, isPending, id_kelas_kuliah_jadwal }) {
      const { content: contentDialog } = useGetQueryDetail<KrsDetail[]>({
         endpoint: "/perkuliahan/kelas/kelas-kuliah/peserta-kelas",
         params: {
            id_kelas_kuliah: String(original.id_kelas_kuliah),
         },
      });

      const optionsStatusPresensi = useSelectOptions(
         Object.keys(status_presensi).map((item) => ({
            value: String(item),
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );

      const handleSubmit = async () => {
         resetServerErrors(form);
         await form.handleSubmit();
      };

      return (
         <Dialog>
            <DialogTrigger asChild>
               <Button className="h-6" onClick={() => form.setFieldValue("id_kelas_kuliah_jadwal", id_kelas_kuliah_jadwal)}>
                  <Users2 />
               </Button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl">
               <DialogHeader>
                  <DialogTitle>Presensi Peserta Kelas</DialogTitle>
                  <DialogDescription>Kelola dan catat kehadiran peserta pada kelas yang dipilih.</DialogDescription>
               </DialogHeader>
               <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4">
                  <DataTable
                     data={contentDialog ?? []}
                     total={contentDialog.length ?? 0}
                     columns={defineColumns<KrsDetail>()([
                        {
                           header: "no",
                           meta: {
                              className: "text-center w-20",
                           },
                           cell: ({ row }) => {
                              return row.index + 1;
                           },
                        },
                        {
                           header: "nim",
                           accessorKey: "krs.riwayat_pendidikan.nim",
                           meta: {
                              className: "w-50",
                           },
                        },
                        {
                           header: "nama mahasiswa",
                           accessorKey: "krs.riwayat_pendidikan.mahasiswa.nama_mahasiswa",
                        },
                        {
                           header: "status",
                           meta: {
                              className: "text-center w-50",
                           },
                           cell: ({ row }) => {
                              const { original: rowData } = row;

                              return (
                                 <form.AppField
                                    name={`status.${rowData.krs.riwayat_pendidikan.id}`}
                                    defaultValue="HADIR"
                                 >
                                    {(field) => <field.Select options={optionsStatusPresensi} className="p-0 m-0" />}
                                 </form.AppField>
                              );
                           },
                        },
                     ])}
                  />
               </div>
               <DialogFooter>
                  <DialogClose asChild>
                     <ButtonGroup>
                        <Button disabled={isPending} onClick={handleSubmit}>
                           {isPending ? <Spinner /> : <Save />} Simpan
                        </Button>
                        <Button variant="outline" disabled={isPending}>
                           <X /> Batal
                        </Button>
                     </ButtonGroup>
                  </DialogClose>
               </DialogFooter>
            </DialogContent>
         </Dialog>
      );
   },
});
