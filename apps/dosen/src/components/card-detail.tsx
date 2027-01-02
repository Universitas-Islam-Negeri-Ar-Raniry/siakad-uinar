import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ReactNode } from "react";
import { ButtonGroup } from "./ui/button-group";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
   title?: string;
   endpoint?: string;
   children?: ReactNode;
   cardAction?: ReactNode;
   fullRedirect?: boolean;
   onBackActionClick?: () => void;
   className?: string;
   headerClassName?: string;
   contentClassName?: string;
};

export default function CardDetail({
   title,
   children,
   endpoint,
   cardAction,
   fullRedirect = true,
   onBackActionClick,
   className,
   headerClassName,
   contentClassName,
}: Props) {
   const navigate = useNavigate();

   const handleClickKembali = () => {
      if (fullRedirect) {
         return navigate(endpoint ?? "");
      } else {
         return onBackActionClick?.();
      }
   };

   return (
      <Card className={cn(className)}>
         <CardHeader className={cn("max-lg:has-data-[slot=card-action]:grid-cols-1", headerClassName)}>
            <CardTitle>Detail {title}</CardTitle>
            <CardDescription>Menampilkan informasi lengkap {title?.toLowerCase()} yang tersedia pada sistem.</CardDescription>
            <CardAction className="max-lg:col-start-1 max-lg:row-span-1 max-lg:row-start-3 max-lg:mt-2 max-lg:justify-self-start">
               <ButtonGroup className="max-lg:flex-wrap max-lg:gap-y-2">
                  {fullRedirect && (
                     <Button variant="outline" onClick={handleClickKembali}>
                        <ChevronLeft /> Kembali Ke Daftar
                     </Button>
                  )}
                  {cardAction}
               </ButtonGroup>
            </CardAction>
         </CardHeader>
         <CardContent className={cn(contentClassName)}>{children}</CardContent>
      </Card>
   );
}
