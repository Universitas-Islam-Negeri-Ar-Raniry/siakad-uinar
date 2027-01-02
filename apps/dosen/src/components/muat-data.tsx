import type { UseQueryResult } from "@tanstack/react-query";
import { Skeleton } from "boneyard-js/react";
import type { ReactNode } from "react";
import type { ApiError } from "@/hooks/apiClient";
import { GagalMemuat } from "./gagal-memuat";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "./ui/empty";

type Props<T> = {
   query: UseQueryResult<{ data: T }, unknown>;
   /** Nama skeleton Boneyard. */
   name: string;
   /** Nama data untuk pesan gagal, misalnya "Jadwal mingguan". */
   title: string;
   /** Kelas tiap balok skeleton, misalnya garis tepi agar sel tabel tidak menyatu. */
   boneClass?: string;
   children: (data: T) => ReactNode;
};

/** Alamat detail yang salah, atau data milik dosen lain. Mencoba lagi tidak akan mengubah hasilnya. */
const tidakDitemukan = (error: unknown) => [400, 404].includes((error as Partial<ApiError> | null)?.status ?? 0);

/** Menampilkan skeleton saat data dimuat, pesan dengan tombol coba lagi saat gagal, lalu isinya. */
export function MuatData<T>({ query, name, title, boneClass, children }: Props<T>) {
   if (query.isError && !query.isFetching) {
      if (tidakDitemukan(query.error)) {
         return (
            <Empty className="border border-dashed">
               <EmptyHeader>
                  <EmptyTitle>{title} tidak ditemukan</EmptyTitle>
                  <EmptyDescription>Periksa kembali alamatnya, atau pilih dari daftar.</EmptyDescription>
               </EmptyHeader>
            </Empty>
         );
      }

      return <GagalMemuat title={title} onRetry={() => void query.refetch()} />;
   }

   return (
      // Skeleton ditangkap per lebar layar, sedangkan isinya lebih sempit karena sidebar.
      <Skeleton loading={!query.data} name={name} stagger={5} boneClass={boneClass} select="viewport">
         {query.data ? children(query.data.data) : null}
      </Skeleton>
   );
}
