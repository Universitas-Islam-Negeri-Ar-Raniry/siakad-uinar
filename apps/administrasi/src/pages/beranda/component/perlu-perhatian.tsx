import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { teksPeringatan, type Peringatan } from "../utils";
import type { Sinkron } from "./status-sinkron";

const MAKS_TAMPIL = 5;

type Baris = { id: string; teks: string; url: string; berat: boolean };

type Props = { peringatan: Peringatan[]; daftarSinkron: Sinkron[] };

export default function PerluPerhatian({ peringatan, daftarSinkron }: Props) {
   const sinkronTidakDiketahui = daftarSinkron.some((item) => item.error);
   const daftar: Baris[] = [
      ...daftarSinkron
         .filter(({ content, error }) => !error && (content.status === "failed" || content.status === "paused"))
         .map(({ nama, content }) => ({
            id: `sinkron-${nama}`,
            teks: `Sinkronisasi ${nama.toLowerCase()} ${content.status === "failed" ? "gagal" : "dijeda"}`,
            url: "/sinkron-data",
            berat: content.status === "failed",
         })),
      ...peringatan.map((item) => ({
         id: `${item.id_aplikasi}-${item.awalan}`,
         teks: teksPeringatan(item),
         url: `/aplikasi-internal/detail/${item.id_aplikasi}`,
         berat: item.jenis === "TANPA_KEY",
      })),
   ];
   const sisa = daftar.length - MAKS_TAMPIL;

   return (
      <Card>
         <CardHeader>
            <CardTitle>Perlu perhatian</CardTitle>
         </CardHeader>
         <CardContent>
            {daftar.length === 0 ? (
               <p className="flex items-center gap-2 text-muted-foreground">
                  {sinkronTidakDiketahui ? (
                     "Tidak ada masalah pada API key. Status sinkronisasi belum diketahui."
                  ) : (
                     <>
                        <CircleCheck className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                        Semua normal
                     </>
                  )}
               </p>
            ) : (
               <ul className="divide-y">
                  {daftar.slice(0, MAKS_TAMPIL).map(({ id, teks, url, berat }) => {
                     const Ikon = berat ? CircleAlert : TriangleAlert;

                     return (
                        <li key={id} className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
                           <Ikon
                              className={berat ? "size-4 shrink-0 text-destructive" : "size-4 shrink-0 text-amber-600 dark:text-amber-400"}
                              aria-hidden
                           />
                           <span className="min-w-0 flex-1 wrap-break-word">{teks}</span>
                           <Button asChild size="sm" variant="outline">
                              <Link to={url} aria-label={`Lihat: ${teks}`}>
                                 Lihat
                              </Link>
                           </Button>
                        </li>
                     );
                  })}
               </ul>
            )}
            {sisa > 0 && (
               <Link to="/aplikasi-internal" className="mt-3 inline-block text-muted-foreground underline underline-offset-4">
                  {sisa} peringatan lainnya
               </Link>
            )}
         </CardContent>
      </Card>
   );
}
