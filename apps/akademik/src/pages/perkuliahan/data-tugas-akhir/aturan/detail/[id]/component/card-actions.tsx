import { Button } from "@/components/ui/button";
import type { CardActionsConfig } from "../../../utils";
import { Edit, Plus, Save, X } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export default function CardActions({ tabActive, openForms, setOpenForms, setDetailID, isPending, handleSubmit }: CardActionsConfig) {
   const handleClickBatal = () => {
      setOpenForms(false);
      setDetailID("");
   };

   const handleClickTambah = () => {
      setDetailID("");
      setOpenForms(true);
   };

   if (openForms) {
      return (
         <>
            <Button variant="destructive" onClick={handleClickBatal} disabled={isPending}>
               <X /> Batal
            </Button>
            <Button onClick={handleSubmit} disabled={isPending}>
               {isPending ? <Spinner /> : <Save />} Simpan
            </Button>
         </>
      );
   }

   switch (tabActive) {
      case "detail-tahap":
         return (
            <Button onClick={handleClickTambah}>
               <Plus /> Tambah Tahap
            </Button>
         );
      case "syarat-tugas-akhir":
         return (
            <Button onClick={handleClickTambah}>
               <Plus /> Tambah Syarat
            </Button>
         );
      case "komposisi-nilai-tugas-akhir":
         return (
            <Button onClick={handleClickTambah} className="bg-yellow-600 hover:bg-yellow-700">
               <Edit /> Edit Komposisi
            </Button>
         );
      default:
         return null;
   }
}
