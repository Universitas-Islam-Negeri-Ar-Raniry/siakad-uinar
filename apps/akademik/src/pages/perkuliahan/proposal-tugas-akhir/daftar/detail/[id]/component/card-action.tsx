import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Save, X } from "lucide-react";
import type { CardActionProps } from "../../../utils";
import { Spinner } from "@/components/ui/spinner";

function CardAction({ tabActive, setOpenForms, openForms, handleSubmit, isPending }: CardActionProps) {
   switch (tabActive) {
      case "bimbingan-proposal":
         return openForms ? (
            <>
               <Button variant="destructive" onClick={() => setOpenForms(false)} disabled={isPending}>
                  <X /> Batal
               </Button>
               <Button disabled={isPending} onClick={handleSubmit}>
                  {isPending ? <Spinner /> : <Save />} Simpan
               </Button>
            </>
         ) : (
            <Button onClick={() => setOpenForms(true)}>
               <Plus /> Tambah Pembimbing
            </Button>
         );
      default:
         return null;
   }
}

export default memo(CardAction);
