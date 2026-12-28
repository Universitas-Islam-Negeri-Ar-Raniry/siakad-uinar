import { Button } from "@/components/ui/button";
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
import { useAppForm } from "@/hooks/form";
import { Shuffle } from "lucide-react";
import { appFormValues, endpoint, type ContentOptionsForms } from "../utils";
import { lazy, useCallback, useState } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { ButtonGroup } from "@/components/ui/button-group";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Spinner } from "@/components/ui/spinner";
import { transformLulusDo } from "@/lib/types/lulus_do";
import { BoneSuspense } from "boneyard-js/react";

const DataLama = lazy(() =>
   import("./data-lama").then((module) => ({
      default: module.DataLama,
   })),
);
const DataBaru = lazy(() =>
   import("./data-baru").then((module) => ({
      default: module.DataBaru,
   })),
);

export default function DialogTransfer() {
   const [openDiaload, setOpenDiaload] = useState<boolean>(false);

   const form = useAppForm({
      defaultValues: appFormValues,
      onSubmit: ({ value }) => {
         const payload = {
            ...value,
            ...transformLulusDo({ ...value }),
         };
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      endpoint,
      form,
      redirect: false,
      refetchQuery: [[endpoint]],
   });

   const { content: contentOptions } = useGetQueryDetail<ContentOptionsForms>({
      endpoint,
      id: "options-forms",
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Dialog open={openDiaload} onOpenChange={setOpenDiaload}>
         <DialogTrigger asChild>
            <Button className="bg-yellow-600 hover:bg-yellow-700" onClick={() => setOpenDiaload(true)}>
               <Shuffle />
               Pindah Program Studi
            </Button>
         </DialogTrigger>
         <DialogContent className="sm:max-w-200 max-w-200 w-200">
            <DialogHeader>
               <DialogTitle>Pindah / Mutasi Mahasiswa</DialogTitle>
               <DialogDescription>
                  Pindahkan mahasiswa dari program studi asal ke program studi tujuan. Pastikan NIM baru dan seluruh data mutasi sudah benar
                  sebelum proses dilakukan.
               </DialogDescription>
            </DialogHeader>
            <div className="space-y-5">
               <div className="row">
                  <div className="col">
                     <BoneSuspense name="perkuliahan_administrasi_transfer_mahasiswa_component_dialog_transfer_data_lama">
                        <DataLama form={form} contentOptions={contentOptions} />
                     </BoneSuspense>
                  </div>
                  <div className="col">
                     <BoneSuspense name="perkuliahan_administrasi_transfer_mahasiswa_component_dialog_transfer_data_baru">
                        <DataBaru form={form} contentOptions={contentOptions} />
                     </BoneSuspense>
                  </div>
               </div>

               {/* WARNING */}
               <div className="rounded-md border border-yellow-300 bg-yellow-50 p-3 text-sm dark:border-yellow-800 dark:bg-yellow-950/30">
                  <p className="font-medium text-yellow-800 dark:text-yellow-400">Perhatian</p>

                  <p className="mt-1 text-yellow-700 dark:text-yellow-500">
                     Pastikan NIM baru dan program studi tujuan sudah benar. Proses mutasi akan mengubah data akademik mahasiswa ke program
                     studi tujuan.
                  </p>
               </div>
            </div>
            <DialogFooter>
               <ButtonGroup>
                  <DialogClose asChild disabled={isPending}>
                     <Button variant="outline">Batal</Button>
                  </DialogClose>
                  <Button className="bg-yellow-600 hover:bg-yellow-700" onClick={handleSubmit} disabled={isPending}>
                     {isPending ? <Spinner /> : <Shuffle />}
                     Proses Mutasi
                  </Button>
               </ButtonGroup>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
