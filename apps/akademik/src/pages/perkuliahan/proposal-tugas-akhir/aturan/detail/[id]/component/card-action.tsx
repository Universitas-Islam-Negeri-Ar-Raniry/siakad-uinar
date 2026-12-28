import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Save, X } from "lucide-react";
import type { CardActionInterface } from "../../../utils";
import { Spinner } from "@/components/ui/spinner";

const formTabs = ["detail-tahap", "syarat-proposal"];

function CardAction({ openForms, setOpenForms, isPending, handleSubmit, setIDEdit, tabActive, jumlah_detail_tahap }: CardActionInterface) {
   if (!formTabs.includes(tabActive)) {
      return null;
   }

   if (openForms) {
      return (
         <>
            <Button
               variant="destructive"
               className="dark:bg-destructive/20 dark:hover:bg-destructive/30"
               onClick={() => {
                  setOpenForms(false);
                  setIDEdit("");
               }}
            >
               <X /> Batal
            </Button>
            <Button disabled={isPending} onClick={handleSubmit}>
               {isPending ? <Spinner /> : <Save />} Simpan
            </Button>
         </>
      );
   }

   if (tabActive === "syarat-proposal" && jumlah_detail_tahap <= 0) {
      return null;
   }

   return (
      <Button onClick={() => setOpenForms(true)}>
         <Plus /> Tambah Data
      </Button>
   );
}

export default memo(CardAction);
