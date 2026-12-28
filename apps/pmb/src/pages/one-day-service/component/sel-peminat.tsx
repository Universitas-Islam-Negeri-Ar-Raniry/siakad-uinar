import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Eye, Mail, MessageCircle, MoreVertical, Pencil, Phone, PhoneCall } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { tautanWhatsApp, type PeminatRow } from "../utils";

type Props = Readonly<{ row: PeminatRow }>;

const KEMBALI = encodeURIComponent("/one-day-service");

export function SelNama({ row }: Props) {
   return (
      <div className="min-w-36">
         <Link to={`/pendaftar/detail/${row.id}`} className="font-medium text-foreground hover:underline">
            {row.nama_mahasiswa}
         </Link>
         <div className="font-mono text-xs text-muted-foreground tabular-nums">{row.kode_pendaftar}</div>
         {(row.aktif === "TIDAK" || row.status_bayar_formulir === "TIDAK") && (
            <div className="mt-1 flex flex-wrap gap-1">
               {row.aktif === "TIDAK" && <Badge variant="outline">Akun belum aktif</Badge>}
               {row.status_bayar_formulir === "TIDAK" && <Badge variant="secondary">Belum bayar formulir</Badge>}
            </div>
         )}
      </div>
   );
}

export function SelProdi({ row }: Props) {
   if (row.pilihan_prodi.length === 0) return <span className="text-sm text-muted-foreground">Belum memilih prodi</span>;
   return (
      <ul className="flex flex-wrap gap-1">
         {row.pilihan_prodi.map((p) => (
            <li key={p.pilihan_ke}>
               <Badge variant="outline" className="h-auto max-w-full text-left whitespace-normal">
                  {p.nama}
               </Badge>
            </li>
         ))}
      </ul>
   );
}

export function SelKontak({ row }: Props) {
   const nomor = row.handphone || row.telepon;
   return (
      <div className="space-y-1 text-sm">
         <div className="flex items-center gap-1.5">
            <MessageCircle className="size-4 shrink-0 text-green-600 dark:text-green-400" aria-hidden />
            {nomor ? (
               <span className="tabular-nums">{nomor}</span>
            ) : (
               <span className="text-pink-600 dark:text-pink-400">Nomor belum diisi</span>
            )}
         </div>
         <div className="flex items-center gap-1.5">
            <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            {row.email ? (
               <span className="break-all">{row.email}</span>
            ) : (
               <span className="text-pink-600 dark:text-pink-400">Email belum diisi</span>
            )}
         </div>
      </div>
   );
}

function TombolTautan({ href, label, children }: Readonly<{ href: string | null; label: string; children: ReactNode }>) {
   if (!href) {
      return (
         <Button variant="ghost" size="icon-sm" disabled aria-label={`${label} (tidak tersedia)`}>
            {children}
         </Button>
      );
   }
   return (
      <Button variant="ghost" size="icon-sm" asChild>
         <a
            href={href}
            aria-label={label}
            title={label}
            {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
         >
            {children}
         </a>
      </Button>
   );
}

export function SelAksi({ row }: Props) {
   const nama = row.nama_mahasiswa;
   const telepon = (row.handphone || row.telepon || "").replace(/[^\d+]/g, "");
   return (
      <div className="flex items-center">
         <TombolTautan href={tautanWhatsApp(row.handphone || row.telepon, nama)} label={`WhatsApp ${nama}`}>
            <Phone aria-hidden />
         </TombolTautan>
         <TombolTautan href={row.email ? `mailto:${row.email}` : null} label={`Email ${nama}`}>
            <Mail aria-hidden />
         </TombolTautan>
         <Button variant="ghost" size="icon-sm" asChild>
            <Link to={`/pendaftar/forms/${row.id}?kembali=${KEMBALI}`} aria-label={`Edit ${nama}`} title={`Edit ${nama}`}>
               <Pencil aria-hidden />
            </Link>
         </Button>
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
               <Button variant="ghost" size="icon-sm" aria-label={`Opsi lain ${nama}`}>
                  <MoreVertical aria-hidden />
               </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
               <DropdownMenuItem asChild>
                  <Link to={`/pendaftar/detail/${row.id}`}>
                     <Eye aria-hidden /> Lihat detail
                  </Link>
               </DropdownMenuItem>
               {telepon && (
                  <DropdownMenuItem asChild>
                     <a href={`tel:${telepon}`}>
                        <PhoneCall aria-hidden /> Telepon langsung
                     </a>
                  </DropdownMenuItem>
               )}
            </DropdownMenuContent>
         </DropdownMenu>
      </div>
   );
}
