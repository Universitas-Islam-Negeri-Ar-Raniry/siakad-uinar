import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Edit, Save } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export default function CardActions({
   tabActive,
   editForms,
   isPending,
   handleSubmit,
   setEditForms,
}: {
   tabActive: string;
   editForms: boolean;
   isPending: boolean;
   setEditForms: Dispatch<SetStateAction<boolean>>;
   handleSubmit: () => void;
}) {
   switch (tabActive) {
      case "tahun-kurikulum":
         return editForms ? (
            <>
               <Button
                  disabled={isPending}
                  variant="destructive"
                  className="border border-input bg-destructive/10 text-destructive hover:bg-destructive/20"
                  onClick={() => setEditForms(false)}
               >
                  Batal
               </Button>
               <Button type="submit" disabled={isPending} onClick={handleSubmit}>
                  {isPending ? <Spinner /> : <Save />} Simpan
               </Button>
            </>
         ) : (
            <Button variant="outline" className="bg-yellow-400" onClick={() => setEditForms(!editForms)}>
               <Edit />
               Edit
            </Button>
         );
      default:
         return null;
   }
}
