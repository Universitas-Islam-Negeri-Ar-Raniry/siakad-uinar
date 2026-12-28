import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDownIcon, LogInIcon, LogOutIcon, UserRoundIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "@/lib/auth-client";
import { qkPortal } from "@/lib/portal/api";

/** Tombol Masuk, atau menu akun bila calon mahasiswa sudah masuk. */
export default function AkunMenu({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
   const { data: session, isPending } = useSession();
   const navigate = useNavigate();
   const queryClient = useQueryClient();
   const userIdRef = useRef<string | null | undefined>(undefined);

   useEffect(() => {
      if (isPending) return;

      const userId = session?.user.id ?? null;
      if (userIdRef.current !== undefined && userIdRef.current !== userId) {
         queryClient.removeQueries({ queryKey: qkPortal.semua });
      }
      userIdRef.current = userId;
   }, [isPending, queryClient, session?.user.id]);

   if (isPending) return null;

   if (!session) {
      return (
         <Button asChild className={className}>
            <Link to="/masuk" onClick={onNavigate}>
               <LogInIcon data-icon="inline-start" aria-hidden />
               Masuk
            </Link>
         </Button>
      );
   }

   async function keluar() {
      onNavigate?.();
      await signOut();
      navigate("/", { replace: true });
   }

   return (
      <DropdownMenu>
         <DropdownMenuTrigger asChild>
            <Button variant="outline" className={className}>
               <UserRoundIcon data-icon="inline-start" aria-hidden />
               <span className="max-w-32 truncate">{session.user.name}</span>
               <ChevronDownIcon className="size-4" aria-hidden />
            </Button>
         </DropdownMenuTrigger>
         <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{session.user.email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
               <Link to="/akun" onClick={onNavigate}>Pengaturan akun</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
               <Link to="/notifikasi" onClick={onNavigate}>Notifikasi</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
               <Link to="/daftar" onClick={onNavigate}>
                  Pendaftaran saya
               </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={keluar}>
               <LogOutIcon aria-hidden />
               Keluar
            </DropdownMenuItem>
         </DropdownMenuContent>
      </DropdownMenu>
   );
}
