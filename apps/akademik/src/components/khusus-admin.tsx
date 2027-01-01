import { ShieldX } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { HALAMAN_AWAL_OPERATOR } from "@/lib/akses-operator";

export function KhususAdmin() {
   return (
      <Empty>
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <ShieldX />
            </EmptyMedia>
            <EmptyTitle>Halaman khusus administrator</EmptyTitle>
            <EmptyDescription>Akun operator tidak memiliki akses ke halaman ini.</EmptyDescription>
         </EmptyHeader>
         <Button asChild>
            <Link to={HALAMAN_AWAL_OPERATOR}>Buka daftar mahasiswa</Link>
         </Button>
      </Empty>
   );
}
