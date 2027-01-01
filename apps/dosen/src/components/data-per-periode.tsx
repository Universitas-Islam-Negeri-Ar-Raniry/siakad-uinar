import { useApiQuery } from "@/hooks/use-api-query";
import { useState, type ReactNode } from "react";
import { SelectControl } from "./forms/select-control";
import { MuatData } from "./muat-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "./ui/empty";

interface Periode {
   id_periode: number;
   nama: string;
   status: "AKTIF" | "TIDAK_AKTIF";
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
   children: (data: T[]) => ReactNode;
};

/** Halaman berisi data satu periode, dengan pilihan periode. Awalnya periode aktif, atau yang terbaru bila tidak ada. */
export function DataPerPeriode<T>({ endpoint, name, title, description, kosong, children }: Props<T>) {
   const [idPeriode, setIdPeriode] = useState("");

   const options = useApiQuery<{ data: Periode[] }>({ url: `${endpoint}/options`, options: { enabled: true } });
   const periode = options.data?.data ?? [];
   const terpilih =
      periode.find((item) => String(item.id_periode) === idPeriode) ?? periode.find((item) => item.status === "AKTIF") ?? periode[0];

   const query = useApiQuery<{ data: T[] }>({
      url: endpoint,
      params: { id_periode: terpilih?.id_periode },
      options: { enabled: !!terpilih },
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
                     onChange={setIdPeriode}
                     options={periode.map((item) => ({
                        value: String(item.id_periode),
                        label: item.status === "AKTIF" ? `${item.nama} (aktif)` : item.nama,
                     }))}
                  />
                  {options.isError ? (
                     <MuatData query={options} name={name} title="Pilihan periode">
                        {() => null}
                     </MuatData>
                  ) : (
                     <MuatData query={query} name={name} title={title}>
                        {children}
                     </MuatData>
                  )}
               </>
            )}
         </CardContent>
      </Card>
   );
}
