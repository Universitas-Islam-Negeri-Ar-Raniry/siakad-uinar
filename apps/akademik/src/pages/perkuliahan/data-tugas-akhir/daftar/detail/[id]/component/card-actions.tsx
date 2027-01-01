import { Button } from "@/components/ui/button";
import { type CardActionsParams } from "../../../utils";
import { ChevronLeft, Edit, Plus, Save, X } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

// Hanya tab ini yang punya form; openForms bisa true saat pindah ke tab lain.
const FORM_TABS: CardActionsParams["tabActive"][] = ["pembimbing", "bimbingan", "jadwal-ujian", "nilai-akhir"];

export default function CardActions({
   isOperator,
   tabActive,
   setOpenForms,
   openForms,
   handleSubmit,
   isPending,
   setDetailID,
   setOpenDetail,
   openDetail,
}: CardActionsParams) {
   const handleClickBatal = () => {
      setOpenForms(false);
      setOpenDetail(false);
      setDetailID("");
   };

   if (openForms && FORM_TABS.includes(tabActive)) {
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

   if (isOperator && !(tabActive === "bimbingan" && openDetail)) {
      return null;
   }

   switch (tabActive) {
      case "pembimbing":
         return (
            <Button onClick={() => setOpenForms(true)}>
               <Plus /> Tambah Pembimbing
            </Button>
         );
      case "bimbingan":
      case "jadwal-ujian":
         return openDetail ? (
            <Button variant="outline" onClick={handleClickBatal}>
               <ChevronLeft /> Kembali Ke Daftar
            </Button>
         ) : (
            <Button onClick={() => setOpenForms(true)}>
               <Plus /> {tabActive === "bimbingan" ? "Tambah Bimbingan" : "Tambah Jadwal Ujian"}
            </Button>
         );
      case "nilai-akhir":
         return (
            <Button onClick={() => setOpenForms(true)} className="bg-yellow-600 hover:bg-yellow-700">
               <Edit /> Ubah Nilai Akhir
            </Button>
         );
      default:
         return null;
   }
}
