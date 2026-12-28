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
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatTanggalID } from "@/lib/utils";
import { endpoint, MAKS_KUNCI_AKTIF, statusKunci, type Aplikasi, type Kunci, type StatusKunci } from "../../utils";
import { BuatKunciDialog } from "./buat-kunci-dialog";
import { LihatKunciDialog } from "./lihat-kunci-dialog";

const varianStatus: Record<StatusKunci, "secondary" | "outline" | "destructive"> = {
   Aktif: "secondary",
   Kedaluwarsa: "outline",
   Dicabut: "destructive",
};

export default function DaftarKunci({ aplikasi }: { aplikasi: Aplikasi }) {
   const daftar = aplikasi.api_kunci ?? [];
   const penuh = daftar.filter((kunci) => statusKunci(kunci) === "Aktif").length >= MAKS_KUNCI_AKTIF;

   return (
      <section className="space-y-3">
         <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
               <h3 className="font-medium">API key</h3>
               {penuh && (
                  <p className="text-muted-foreground text-sm">Sudah ada dua key aktif. Cabut salah satu untuk membuat key baru.</p>
               )}
            </div>
            <BuatKunciDialog idAplikasi={aplikasi.id} disabled={penuh} />
         </div>
         <Table>
            <TableHeader>
               <TableRow>
                  <TableHead>Key</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Kedaluwarsa</TableHead>
                  <TableHead>Terakhir dipakai</TableHead>
                  <TableHead className="w-20" />
               </TableRow>
            </TableHeader>
            <TableBody>
               {daftar.length === 0 && (
                  <TableRow>
                     <TableCell colSpan={5} className="text-muted-foreground text-center">
                        Belum ada key untuk aplikasi ini.
                     </TableCell>
                  </TableRow>
               )}
               {daftar.map((kunci) => (
                  <BarisKunci key={kunci.id} aplikasi={aplikasi} kunci={kunci} />
               ))}
            </TableBody>
         </Table>
      </section>
   );
}

function BarisKunci({ aplikasi, kunci }: { aplikasi: Aplikasi; kunci: Kunci }) {
   const status = statusKunci(kunci);
   const { onSubmit, isPending } = useSubmitData({
      endpoint: `${endpoint}/${aplikasi.id}/kunci/${kunci.id}/cabut`,
      redirect: false,
      refetchQuery: [[`${endpoint}/${aplikasi.id}`]],
   });

   return (
      <TableRow>
         <TableCell className="font-mono">siakad_{kunci.awalan}</TableCell>
         <TableCell>
            <Badge variant={varianStatus[status]}>{status}</Badge>
         </TableCell>
         <TableCell>
            {kunci.kedaluwarsa_pada ? formatTanggalID(kunci.kedaluwarsa_pada, "dd MMM yyyy") : "Tanpa batas waktu"}
         </TableCell>
         <TableCell>
            {kunci.terakhir_dipakai ? formatTanggalID(kunci.terakhir_dipakai, "dd MMM yyyy, HH:mm") : "Belum pernah"}
         </TableCell>
         <TableCell>
            {status === "Aktif" && (
               <div className="flex justify-end gap-2">
                  {kunci.bisa_dilihat && <LihatKunciDialog idAplikasi={aplikasi.id} kunci={kunci} />}
                  <AlertDialog>
                     <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" disabled={isPending}>
                           Cabut
                        </Button>
                     </AlertDialogTrigger>
                     <AlertDialogContent>
                        <AlertDialogHeader>
                           <AlertDialogTitle>Cabut key siakad_{kunci.awalan}?</AlertDialogTitle>
                           <AlertDialogDescription>
                              {aplikasi.nama} akan langsung kehilangan akses lewat key ini. Key yang dicabut tidak bisa diaktifkan lagi.
                           </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                           <AlertDialogCancel>Batal</AlertDialogCancel>
                           <AlertDialogAction onClick={() => onSubmit()}>Cabut</AlertDialogAction>
                        </AlertDialogFooter>
                     </AlertDialogContent>
                  </AlertDialog>
               </div>
            )}
         </TableCell>
      </TableRow>
   );
}
