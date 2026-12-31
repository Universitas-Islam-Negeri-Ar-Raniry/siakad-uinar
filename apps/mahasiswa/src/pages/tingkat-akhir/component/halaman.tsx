import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
   children,
}: Readonly<HalamanProps>) {
   const gagal = Boolean(error) && kosong;

   return (
      <Skeleton loading={isLoading} name="akademik_aktivitas_dan_prestasi_detail">
         <Card>
            <CardHeader>
               <CardTitle>{title}</CardTitle>
               <CardDescription>{description}</CardDescription>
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
