import { queryClient } from "@/hooks/queryClient";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Krs } from "@/lib/types/krs";
import { endpoint } from "../../utils";

const endpointPengisian = `${endpoint}/pengisian-kartu-rencana-studi`;

/** KRS mahasiswa pada periode aktif; kosong bila mahasiswa belum memilih kelas. */
export const useKrsTersimpan = (id_riwayat_pendidikan: string) => {
   const { content, isLoading, error, refetch } = useGetQueryDetail<Partial<Krs>>({
      endpoint: `${endpointPengisian}/krs-tersimpan`,
      params: { id_riwayat_pendidikan },
   });

   return { krs: content, isLoading, error, refetch };
};

/** KRS yang belum ada diperlakukan sebagai draft karena kelas pertama yang membuatnya. */
export const isKrsBisaDiubah = (krs: Partial<Krs>) => !krs.id || krs.status === "DRAFT";

/** Menyegarkan semua tab yang menampilkan kelas di KRS, termasuk pilihan kelas yang bisa ditambahkan. */
export const segarkanKrs = () =>
   Promise.all(
      [
         `${endpointPengisian}/krs-tersimpan`,
         `${endpointPengisian}/daftar-kelas`,
         `${endpoint}/kartu-rencana-studi`,
         `${endpoint}/sunting-krs`,
         `${endpoint}/sunting-krs/init-config-sunting-krs`,
      ].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
   );
