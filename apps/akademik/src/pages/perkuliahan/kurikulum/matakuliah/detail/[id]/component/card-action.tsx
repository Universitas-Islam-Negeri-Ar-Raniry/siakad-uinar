import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Edit, Plus, Save, X } from "lucide-react";
import type { CartActionInit } from "../utils";

function CancelSaveButtons({
   isPending,
   setAddForms,
   setEditForms,
   handleSubmit,
}: Pick<CartActionInit, "isPending" | "setAddForms" | "setEditForms" | "handleSubmit">) {
   return (
      <>
         <Button
            variant="destructive"
            className="border border-input bg-destructive/10 text-destructive hover:bg-destructive/20"
            onClick={() => {
               setAddForms(false);
               setEditForms(false);
            }}
            disabled={isPending}
         >
            <X /> Batal
         </Button>
         <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? <Spinner /> : <Save />} Simpan
         </Button>
      </>
   );
}

const CardAction = memo(function CardAction({
   tabActive,
   addForms,
   setAddForms,
   editForms,
   setEditForms,
   isPending,
   handleSubmit,
}: CartActionInit) {
   switch (tabActive) {
      case "pemetaan-cpl":
      case "pemetaan-cpmk":
      case "detail-rps":
      case "rencana-evaluasi":
         return editForms ? (
            <CancelSaveButtons
               isPending={isPending}
               setAddForms={setAddForms}
               setEditForms={setEditForms}
               handleSubmit={handleSubmit}
            />
         ) : (
            <Button
               className="bg-yellow-600 hover:bg-yellow-700"
               onClick={() => setEditForms(true)}
            >
               <Edit /> Ubah Data
            </Button>
         );

      case "rencana-pembelajaran":
         return addForms || editForms ? (
            <CancelSaveButtons
               isPending={isPending}
               setAddForms={setAddForms}
               setEditForms={setEditForms}
               handleSubmit={handleSubmit}
            />
         ) : (
            <Button onClick={() => setAddForms(true)}>
               <Plus /> Tambah
            </Button>
         );

      default:
         return null;
   }
});

export default CardAction;
