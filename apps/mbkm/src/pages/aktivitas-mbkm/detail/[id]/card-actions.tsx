import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Plus, Save, X, type LucideIcon } from "lucide-react";
import type { DetailTabsMenu } from "../../utils";

type TabAction = {
   label: string;
   icon: LucideIcon;
};

const TAB_ACTIONS: Partial<Record<DetailTabsMenu, TabAction>> = {
   "matakuliah-konversi": {
      label: "Tambah Mata Kuliah",
      icon: Plus,
   },
   pembimbing: {
      label: "Tambah Pembimbing",
      icon: Plus,
   },
};

type CardActionsProps = {
   currentTab: DetailTabsMenu;
   openForms: boolean;
   isPending: boolean;
   onOpenForms: () => void;
   onClose: () => void;
   onSubmit: () => void;
};

export default function CardActions({ currentTab, openForms, isPending, onOpenForms, onClose, onSubmit }: CardActionsProps) {
   if (openForms) {
      return (
         <>
            <Button variant="destructive" onClick={onClose} disabled={isPending}>
               <X /> Batal
            </Button>
            <Button onClick={onSubmit} disabled={isPending}>
               {isPending ? <Spinner /> : <Save />} Simpan
            </Button>
         </>
      );
   }

   const action = TAB_ACTIONS[currentTab];

   if (!action) return null;

   const { label, icon: Icon } = action;

   return (
      <Button onClick={onOpenForms}>
         <Icon /> {label}
      </Button>
   );
}
