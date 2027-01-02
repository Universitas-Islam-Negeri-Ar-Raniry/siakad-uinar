import { useApiQuery } from "@/hooks/use-api-query";
import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { SelectControl } from "./forms/select-control";
import { MuatData } from "./muat-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "./ui/empty";

interface Periode {
   id_periode: number;
   nama: string;
   status: "AKTIF" | "TIDAK_AKTIF";
}

interface Respons<T> {
   data: T[];
   /** Hanya dikirim endpoint yang datanya per halaman. */
   total?: number;
   meta?: { page: number; limit: number };
}

type Props<T> = {
   /** Endpoint daftar; pilihan periodenya diambil dari `${endpoint}/options`. */
   endpoint: string;
   /** Nama skeleton Boneyard. */
   name: string;
   title: string;
   description: string;
   /** Pesan saat belum ada satu periode pun yang memiliki data. */
   kosong: { title: string; description: string };
   /** Parameter tambahan untuk endpoint, misalnya halaman. */
   params?: Record<string, unknown>;
   /** Kelas tiap balok skeleton. */
   boneClass?: string;
   children: (data: T[], respons: Omit<Respons<T>, "data">) => ReactNode;
};

/** Halaman berisi data satu periode, dengan pilihan periode. Awalnya periode aktif, atau yang terbaru bila tidak ada. */
export function DataPerPeriode<T>({ endpoint, name, title, description, kosong, params, boneClass, children }: Props<T>) {
   // Disimpan di alamat halaman agar pilihannya tidak hilang setelah membuka detail lalu kembali.
   const [searchParams, setSearchParams] = useSearchParams();
   const idPeriode = searchParams.get("periode");

   const options = useApiQuery<{ data: Periode[] }>({ url: `${endpoint}/options`, options: { enabled: true } });
   const periode = options.data?.data ?? [];
   const terpilih =
      periode.find((item) => String(item.id_periode) === idPeriode) ?? periode.find((item) => item.status === "AKTIF") ?? periode[0];

   const query = useApiQuery<Respons<T>>({
      url: endpoint,
      params: { ...params, id_periode: terpilih?.id_periode },
      options: {
         enabled: !!terpilih,
         // Saat berpindah halaman, isi lama tetap tampil sampai yang baru datang. Periode lain tetap memakai skeleton.
         placeholderData: (sebelumnya, query) =>
            new URLSearchParams(String(query?.queryKey[1])).get("id_periode") === String(terpilih?.id_periode) ? sebelumnya : undefined,
      },
   });

   const belumAda = options.isSuccess && !terpilih;

   return (
      <Card>
         <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
         </CardHeader>
         <CardContent className="space-y-5">
            {belumAda ? (
               <Empty className="border border-dashed">
                  <EmptyHeader>
                     <EmptyTitle>{kosong.title}</EmptyTitle>
                     <EmptyDescription>{kosong.description}</EmptyDescription>
                  </EmptyHeader>
               </Empty>
            ) : (
               <>
                  <SelectControl
                     className="sm:w-64"
                     aria-label="Periode"
                     placeholder="Pilih periode"
                     disabled={!terpilih}
                     value={terpilih ? String(terpilih.id_periode) : ""}
                     onChange={(value) => setSearchParams({ periode: value }, { replace: true })}
                     options={periode.map((item) => ({
                        value: String(item.id_periode),
                        label: item.status === "AKTIF" ? `${item.nama} (aktif)` : item.nama,
                     }))}
                  />
                  {options.isError ? (
                     <MuatData query={options} name={name} title="Pilihan periode" boneClass={boneClass}>
                        {() => null}
                     </MuatData>
                  ) : (
                     <MuatData query={query} name={name} title={title} boneClass={boneClass}>
                        {(data) => children(data, { total: query.data?.total, meta: query.data?.meta })}
                     </MuatData>
                  )}
               </>
            )}
         </CardContent>
      </Card>
   );
}
