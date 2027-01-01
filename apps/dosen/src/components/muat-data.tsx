import type { UseQueryResult } from "@tanstack/react-query";
import { Skeleton } from "boneyard-js/react";
import type { ReactNode } from "react";
import { GagalMemuat } from "./gagal-memuat";

type Props<T> = {
   query: UseQueryResult<{ data: T }, unknown>;
   /** Nama skeleton Boneyard. */
   name: string;
   /** Nama data untuk pesan gagal, misalnya "Jadwal mingguan". */
   title: string;
   children: (data: T) => ReactNode;
};

/** Menampilkan skeleton saat data dimuat, pesan dengan tombol coba lagi saat gagal, lalu isinya. */
export function MuatData<T>({ query, name, title, children }: Props<T>) {
   if (query.isError && !query.isFetching) {
      return <GagalMemuat title={title} onRetry={() => void query.refetch()} />;
   }

   return (
      <Skeleton loading={!query.data} name={name} stagger={20}>
         {query.data ? children(query.data.data) : null}
      </Skeleton>
   );
}
