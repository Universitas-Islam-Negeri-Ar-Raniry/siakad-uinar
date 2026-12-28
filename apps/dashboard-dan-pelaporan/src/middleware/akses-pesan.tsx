import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { CloudAlert, ShieldX } from "lucide-react";
import { keycloakLogout } from "./keycloak";

export function AksesDitolak({ username }: Readonly<{ username: string }>) {
   return (
      <Empty role="alert" className="min-h-screen">
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <ShieldX />
            </EmptyMedia>
            <EmptyTitle>Anda tidak punya akses</EmptyTitle>
            <EmptyDescription>
               Akun {username} belum diberi akses ke Dashboard & Pelaporan. Hubungi administrator untuk memintanya.
            </EmptyDescription>
         </EmptyHeader>
         <EmptyContent className="flex-row justify-center">
            <Button asChild>
               <a href="/">Kembali ke portal</a>
            </Button>
            <Button variant="outline" onClick={keycloakLogout}>
               Keluar
            </Button>
         </EmptyContent>
      </Empty>
   );
}

export function AksesGagalDiperiksa({ onRetry }: Readonly<{ onRetry: () => void }>) {
   return (
      <Empty role="alert" className="min-h-screen">
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <CloudAlert />
            </EmptyMedia>
            <EmptyTitle>Akses gagal diperiksa</EmptyTitle>
            <EmptyDescription>Layanan Dashboard & Pelaporan tidak dapat dihubungi. Coba beberapa saat lagi.</EmptyDescription>
         </EmptyHeader>
         <EmptyContent>
            <Button onClick={onRetry}>Coba lagi</Button>
         </EmptyContent>
      </Empty>
   );
}
