import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Pencil, Plus, Save, X } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint, type DetailTabsValueItems } from "../../utils";
import { ButtonGroup } from "@/components/ui/button-group";

interface CardActionsProps {
   id?: string;
   tabActive: DetailTabsValueItems;
   openForms: boolean;
   isPending: boolean;
   isPertanyaanTerbuka: boolean;
   onAdd: () => void;
   onCancel: () => void;
   onSave: () => void;
}

export default function CardActions({
   id,
   tabActive,
   openForms,
   isPending,
   isPertanyaanTerbuka,
   onAdd,
   onCancel,
   onSave,
}: CardActionsProps) {
   if (openForms) {
      return (
         <div className="flex flex-wrap gap-2">
            <ButtonGroup>
               <Button variant="outline" onClick={onCancel} disabled={isPending}>
                  <X /> Batal
               </Button>
               <Button onClick={onSave} disabled={isPending}>
                  {isPending ? <Spinner /> : <Save />} Simpan
               </Button>
            </ButtonGroup>
         </div>
      );
   }

   if (tabActive === "jawaban") {
      // Pertanyaan terbuka tidak memiliki pilihan jawaban (ditolak juga oleh backend).
      if (isPertanyaanTerbuka) {
         return (
            <Tooltip>
               <TooltipTrigger asChild>
                  <span tabIndex={0}>
                     <Button disabled>
                        <Plus /> Tambah Pilihan
                     </Button>
                  </span>
               </TooltipTrigger>
               <TooltipContent>Pertanyaan terbuka tidak memiliki pilihan jawaban</TooltipContent>
            </Tooltip>
         );
      }

      return (
         <Button onClick={onAdd}>
            <Plus /> Tambah Pilihan
         </Button>
      );
   }

   return (
      <Button asChild>
         <Link to={`${endpoint}/forms/${id}`}>
            <Pencil /> Ubah
         </Link>
      </Button>
   );
}
