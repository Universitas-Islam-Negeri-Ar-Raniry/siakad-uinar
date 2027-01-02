import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiError } from "@/hooks/apiClient";
import type { ReactNode } from "react";
import { useLocation, useParams } from "react-router-dom";
import CardDetail from "./card-detail";
import { MuatData } from "./muat-data";

type Props<T> = {
   /** Endpoint daftar, sama dengan alamat halaman daftarnya. */
   endpoint: string;
   /** Nama skeleton Boneyard. */
   name: string;
   /** Nama datanya saja, misalnya "Mata Kuliah". */
   title: string;
   /** Parameter tambahan untuk endpoint, misalnya periode. */
   params?: Record<string, unknown>;
   children: (data: T) => ReactNode;
};

/** Halaman detail untuk alamat `${endpoint}/detail/:id`. */
export function HalamanDetail<T>({ endpoint, name, title, params, children }: Props<T>) {
   const { id } = useParams();
   const { search } = useLocation();

   const query = useApiQuery<{ data: T }>({
      url: `${endpoint}/${id}`,
      params,
      options: {
         enabled: true,
         retry: (jumlah, error) => ((error as Partial<ApiError>).status ?? 500) >= 500 && jumlah < 2,
      },
   });

   return (
      <CardDetail title={title} endpoint={`${endpoint}${search}`}>
         <MuatData query={query} name={name} title={`Detail ${title}`}>
            {(data) => <div className="space-y-5">{children(data)}</div>}
         </MuatData>
      </CardDetail>
   );
}
