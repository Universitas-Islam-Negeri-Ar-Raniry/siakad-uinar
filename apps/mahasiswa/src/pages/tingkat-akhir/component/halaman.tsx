import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "boneyard-js/react";
import type { ReactNode } from "react";

type HalamanProps = {
   title: string;
   description: string;
   isLoading: boolean;
   error: unknown;
   onRetry: () => void;
   kosong: boolean;
   judulKosong: string;
   keteranganKosong: string;
   /** Tombol utama; tampil di header, atau di tengah bila datanya masih kosong. */
   aksi?: ReactNode;
   children: ReactNode;
};

/** Kartu halaman tingkat akhir beserta keadaan memuat, gagal, dan kosong. */
export function Halaman({
   title,
   description,
   isLoading,
   error,
   onRetry,
   kosong,
   judulKosong,
   keteranganKosong,
   aksi,
   children,
}: Readonly<HalamanProps>) {
   const gagal = Boolean(error) && kosong;

   return (
      <Skeleton loading={isLoading} name="akademik_aktivitas_dan_prestasi_detail">
         <Card>
            <CardHeader className="max-sm:has-data-[slot=card-action]:grid-cols-1">
               <CardTitle>{title}</CardTitle>
               <CardDescription>{description}</CardDescription>
               {aksi && !kosong && (
                  <CardAction className="max-sm:col-start-1 max-sm:row-span-1 max-sm:row-start-3 max-sm:mt-2 max-sm:justify-self-start">
                     {aksi}
                  </CardAction>
               )}
            </CardHeader>
            <CardContent>
               {!kosong && <div className="space-y-4">{children}</div>}
               {kosong && !isLoading && (
                  <Empty className="border border-dashed">
                     <EmptyHeader>
                        <EmptyTitle>{gagal ? "Data gagal dimuat" : judulKosong}</EmptyTitle>
                        <EmptyDescription>
                           {gagal ? "Periksa koneksi internet Anda, lalu coba muat ulang." : keteranganKosong}
                        </EmptyDescription>
                     </EmptyHeader>
                     {!gagal && aksi && <EmptyContent>{aksi}</EmptyContent>}
                     {gagal && (
                        <EmptyContent>
                           <Button variant="outline" onClick={onRetry}>
                              Coba lagi
                           </Button>
                        </EmptyContent>
                     )}
                  </Empty>
               )}
            </CardContent>
         </Card>
      </Skeleton>
   );
}
