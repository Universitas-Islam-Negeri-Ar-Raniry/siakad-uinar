import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { CardActionsProps, DetailTabsValueItems } from "../../utils";
import { ChevronLeft, Edit, Plus, Save, X, type LucideIcon } from "lucide-react";
import { useCallback } from "react";

type TabTriggerAction = {
   label: string;
   icon: LucideIcon;
   className?: string;
};

const TAB_TRIGGER_ACTIONS: Record<DetailTabsValueItems, TabTriggerAction> = {
   "data-kegiatan": {
      label: "Ubah Sebaran Prodi",
      icon: Edit,
      className: "bg-yellow-600 hover:bg-yellow-700",
   },
   peserta: {
      label: "Tambah Peserta",
      icon: Plus,
   },
   pembimbing: {
      label: "Tambah Pembimbing",
      icon: Plus,
   },
   "rincian-kegiatan": {
      label: "Tambah Rincian Kegiatan",
      icon: Plus,
   },
};

interface FormActionsProps {
   isPending: CardActionsProps["isPending"];
   handleSubmit: CardActionsProps["handleSubmit"];
   onClose: () => void;
}

function FormActions({ isPending, handleSubmit, onClose }: FormActionsProps) {
   return (
      <>
         <Button variant="destructive" onClick={onClose} disabled={isPending}>
            <X /> Batal
         </Button>
         <Button disabled={isPending} onClick={handleSubmit}>
            {isPending ? <Spinner /> : <Save />} Simpan
         </Button>
      </>
   );
}

export default function CardActions({
   tabActive,
   openForms,
   setOpenForms,
   isPending,
   handleSubmit,
   setDetailID,
   openDetail,
   setOpenDetail,
}: CardActionsProps) {
   const handleClose = useCallback(() => {
      setDetailID("");
      setOpenForms(false);
      setOpenDetail(false);
   }, [setDetailID, setOpenForms, setOpenDetail]);

   const handleOpenForms = useCallback(() => {
      setOpenForms(true);
   }, [setOpenForms]);

   if (openForms) {
      return <FormActions isPending={isPending} handleSubmit={handleSubmit} onClose={handleClose} />;
   }

   if (openDetail) {
      return (
         <Button variant="outline" onClick={handleClose}>
            <ChevronLeft /> Kembali Ke Daftar
         </Button>
      );
   }

   const { label, icon: Icon, className } = TAB_TRIGGER_ACTIONS[tabActive];

   return (
      <Button className={className} onClick={handleOpenForms}>
         <Icon /> {label}
      </Button>
   );
}
