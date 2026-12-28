import { Link } from "react-router-dom";
import { SearchXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

interface NotFoundProps {
   title?: string;
   description?: string;
   backTo?: string;
   backLabel?: string;
}

export default function NotFound({
   title = "Halaman tidak ditemukan",
   description = "Alamat yang kamu buka tidak tersedia atau sudah dipindahkan.",
   backTo = "/",
   backLabel = "Kembali ke beranda",
}: NotFoundProps) {
   return (
      <Empty className="py-16">
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle>{title}</EmptyTitle>
            <EmptyDescription>{description}</EmptyDescription>
         </EmptyHeader>
         <EmptyContent>
            <Button asChild>
               <Link to={backTo}>{backLabel}</Link>
            </Button>
         </EmptyContent>
      </Empty>
   );
}
