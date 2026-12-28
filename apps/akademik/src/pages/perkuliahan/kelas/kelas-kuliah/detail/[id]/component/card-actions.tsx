import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Edit, Save, X } from "lucide-react";
import { memo, type Dispatch, type SetStateAction } from "react";

export const CardAction = memo(function CardAction({
   currentTab,
   openForms,
   IDEdit,
   isPending,
   handleSubmit,
   setOpenForms,
}: {
   currentTab: string;
   openForms: boolean;
   IDEdit: string;
   isPending: boolean;
   handleSubmit: () => void;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
}) {
   switch (currentTab) {
      case "jadwal-perkuliahan":
         return (
            openForms &&
            IDEdit && (
               <>
                  <Button variant="destructive" onClick={() => setOpenForms(false)} disabled={isPending}>
                     <X />
                     Batal
                  </Button>
                  <Button onClick={handleSubmit} disabled={isPending}>
                     {isPending ? <Spinner /> : <Save />}
                     Simpan
                  </Button>
               </>
            )
         );
      case "kontrak-kuliah":
         return openForms ? (
            <>
               <Button variant="destructive" onClick={() => setOpenForms(false)} disabled={isPending}>
                  <X />
                  Batal
               </Button>
               <Button onClick={handleSubmit} disabled={isPending}>
                  {isPending ? <Spinner /> : <Save />}
                  Simpan
               </Button>
            </>
         ) : (
            <Button className="bg-yellow-600 hover:bg-yellow-700" onClick={() => setOpenForms(true)}>
               <Edit /> Edit
            </Button>
         );
      case "nilai-perkuliahan":
         return openForms ? (
            <>
               <Button variant="destructive" onClick={() => setOpenForms(false)} disabled={isPending}>
                  <X />
                  Batal
               </Button>
               <Button onClick={handleSubmit} disabled={isPending}>
                  {isPending ? <Spinner /> : <Save />}
                  Simpan
               </Button>
            </>
         ) : (
            <Button className="bg-yellow-600 hover:bg-yellow-700" onClick={() => setOpenForms(true)}>
               <Edit /> Masukkan Nilai
            </Button>
         );
      default:
         return null;
   }
});
