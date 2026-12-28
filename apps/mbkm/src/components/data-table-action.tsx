import { Edit, Eye, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import type { ReactNode } from "react";
import { ButtonGroup } from "./ui/button-group";
import {
   AlertDialog,
   AlertDialogAction,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
   AlertDialogTrigger,
} from "./ui/alert-dialog";

type Props = {
   url?: string;
   id?: string;
   onDelete?: (id: string) => void;
   useDetail?: boolean;
   useEdit?: boolean;
   useDelete?: boolean;
   hash?: string;
   customEditButton?: ReactNode;
   customDetailButton?: ReactNode;
   customButton?: ReactNode;
};

export default function DataTableAction({
   url,
   id,
   onDelete,
   useDetail = true,
   useEdit = true,
   useDelete = true,
   hash = "",
   customEditButton,
   customDetailButton,
   customButton,
}: Readonly<Props>) {
   const navigate = useNavigate();

   return (
      <ButtonGroup className="mx-auto">
         {useDetail &&
            (customDetailButton ? (
               customDetailButton
            ) : (
               <Button className="h-6" onClick={() => navigate(`${url}/detail/${id}${hash && `#${hash}`}`)} variant="outline">
                  <Eye />
               </Button>
            ))}

         {useEdit &&
            (customEditButton ? (
               customEditButton
            ) : (
               <Button className="h-6" variant="outline" onClick={() => navigate(`${url}/forms/${id}${hash && `#${hash}`}`)}>
                  <Edit />
               </Button>
            ))}

         {useDelete && (
            <AlertDialog>
               <AlertDialogTrigger className="group/button inline-flex shrink-0 items-center justify-center rounded-4xl border bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:bg-transparent dark:hover:bg-input/30 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 h-6 hover:cursor-pointer">
                  <Trash2 />
               </AlertDialogTrigger>
               <AlertDialogContent>
                  <AlertDialogHeader>
                     <AlertDialogTitle>Hapus Data</AlertDialogTitle>
                     <AlertDialogDescription>
                        Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.
                     </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                     <AlertDialogCancel className="hover:cursor-pointer">Batal</AlertDialogCancel>
                     <AlertDialogAction className="hover:cursor-pointer" onClick={() => id !== null && onDelete?.(String(id))}>
                        Hapus
                     </AlertDialogAction>
                  </AlertDialogFooter>
               </AlertDialogContent>
            </AlertDialog>
         )}
         {customButton}
      </ButtonGroup>
   );
}
