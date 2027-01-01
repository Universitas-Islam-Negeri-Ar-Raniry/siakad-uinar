import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useAuth } from "@/middleware/use-auth";
import { Presentation } from "lucide-react";

export default function Index() {
   const { user } = useAuth();

   return (
      <div className="flex w-full flex-1 flex-col gap-6 py-2">
         <div className="flex flex-col gap-1">
            <h1 className="text-2xl leading-tight font-semibold tracking-tight sm:text-[28px]">Selamat datang, {user.name}</h1>
            <p className="text-sm text-muted-foreground">{user.username}</p>
         </div>
         <Empty className="border">
            <EmptyHeader>
               <EmptyMedia variant="icon">
                  <Presentation />
               </EmptyMedia>
               <EmptyTitle>Layanan dosen sedang disiapkan</EmptyTitle>
               <EmptyDescription>Halaman pada menu akan dibuka satu per satu setelah selesai dibuat.</EmptyDescription>
            </EmptyHeader>
         </Empty>
      </div>
   );
}
