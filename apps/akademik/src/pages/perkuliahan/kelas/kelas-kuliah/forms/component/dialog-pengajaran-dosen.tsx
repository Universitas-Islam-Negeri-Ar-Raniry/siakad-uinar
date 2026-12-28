import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Search } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { joinNullable } from "@/lib/utils";
import { DetailItem, DetailList } from "@/lib/detail";
import { endpoint } from "../../utils";

type Props = {
   dosen: {
      value: string;
      label: string;
   };
   id_periode: string;
};

type ContentProps = {
   kode_mk: string;
   nama_mk: string;
   sks: number;
   nama_kelas: string;
   hari: string;
   jam_mulai: string;
   jam_selesai: string;
   kode_ruang: string;
};

export default function DialogPengajaranDosen({ dosen, id_periode }: Props) {
   const { isLoading, content } = useGetQueryDetail<ContentProps[]>({
      endpoint: `${endpoint}/pengajaran-dosen`,
      params: {
         nip_dosen: dosen.value,
         id_periode,
      },
   });

   return (
      <Dialog>
         <DialogTrigger asChild>
            <Button className="mt-5.5">
               <Search /> Lihat Pengajaran
            </Button>
         </DialogTrigger>
         <DialogContent className="max-w-6xl">
            <DialogHeader>
               <DialogTitle>Data Pengajaran Dosen</DialogTitle>
               <DialogDescription>
                  Informasi mengenai mata kuliah yang diampu, kelas yang diajar, serta beban mengajar dosen pada periode akademik yang
                  dipilih.
               </DialogDescription>
            </DialogHeader>
            <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4">
               {isLoading ? (
                  <div>loading...</div>
               ) : (
                  <>
                     <div className="row">
                        <DetailList col="12">
                           <DetailItem label="NIP Dosen" value={dosen.value} />
                           <DetailItem label="Nama Dosen" value={dosen.label.split(" - ")[1]} />
                        </DetailList>
                     </div>
                     <DataTable
                        className="mt-4"
                        total={content.length ?? 0}
                        columns={defineColumns<ContentProps>()([
                           {
                              header: "no",
                              cell: ({ row }) => {
                                 return row.index + 1;
                              },
                              meta: {
                                 className: "text-center",
                              },
                           },
                           {
                              header: "kode",
                              accessorKey: "kode_mk",
                           },
                           {
                              header: "nama mata kuliah",
                              accessorKey: "nama_mk",
                           },
                           {
                              header: "sks",
                              accessorKey: "sks",
                              meta: {
                                 className: "text-center",
                              },
                           },
                           {
                              header: "nama kelas",
                              accessorKey: "nama_kelas",
                           },
                           {
                              header: "jadwal",
                              cell: ({ row }) => {
                                 const { original } = row;
                                 return joinNullable(
                                    original.hari,
                                    `${original.jam_mulai} s.d ${original.jam_selesai} @ ${original.kode_ruang}`,
                                 );
                              },
                           },
                        ])}
                        data={content ?? []}
                     />
                  </>
               )}
            </div>
         </DialogContent>
      </Dialog>
   );
}
