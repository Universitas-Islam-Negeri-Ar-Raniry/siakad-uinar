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
               Portal ini hanya untuk dosen. Hubungi administrator bila akun {username} seharusnya terdaftar sebagai dosen.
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
            <EmptyDescription>Layanan dosen tidak dapat dihubungi. Coba beberapa saat lagi.</EmptyDescription>
         </EmptyHeader>
         <EmptyContent>
            <Button onClick={onRetry}>Coba lagi</Button>
         </EmptyContent>
      </Empty>
   );
}
