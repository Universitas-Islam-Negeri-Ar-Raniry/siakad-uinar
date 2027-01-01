import { DetailSection } from "@/components/section-panel";
import { Button } from "@/components/ui/button";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Skeleton } from "boneyard-js/react";
import { MessagesSquare, Plus } from "lucide-react";
import { useState } from "react";
import { endpoint, type Bimbingan as DataBimbingan, type DaftarBimbingan } from "../utils";
import { BarisBimbingan } from "./baris-bimbingan";
import { FormBimbingan } from "./form-bimbingan";

const keterangan = (gagal: boolean, { aktif, pembimbing = [], bimbingan = [] }: DaftarBimbingan) => {
   if (gagal) return "Catatan bimbingan gagal dimuat.";
   if (!aktif) return "Tugas akhir ini tidak aktif, jadi catatan bimbingan tidak bisa ditambah atau diubah.";
   if (pembimbing.length === 0) return "Catatan bisa ditambahkan setelah dosen pembimbing ditetapkan.";

   return bimbingan.length > 0
      ? "Catatan diperiksa program studi. Yang sudah disetujui tidak bisa diubah."
      : "Belum ada catatan. Tambahkan setiap kali Anda selesai bimbingan.";
};

export function Bimbingan({ idTugasAkhir }: Readonly<{ idTugasAkhir: string }>) {
   const url = `${endpoint}/${idTugasAkhir}/bimbingan`;
   const [form, setForm] = useState<{ data?: DataBimbingan }>();
   // Hasil pemeriksaan berubah dari aplikasi Akademik, jadi selalu diambil ulang saat halaman dibuka.
   const { content, isLoading, error, refetch } = useGetQueryDetail<DaftarBimbingan>({
      endpoint: url,
      forceEnable: true,
      options: { staleTime: 0 },
   });
   const hapus = useDeleteMutation({ url, refetchQuery: [[url]] });

   const { aktif, pembimbing = [], bimbingan = [] } = content;
   const gagal = Boolean(error) && aktif === undefined;
   const bolehTambah = Boolean(aktif) && pembimbing.length > 0;

   return (
      <Skeleton loading={isLoading} name="akademik_aktivitas_dan_prestasi_detail">
         <DetailSection icon={MessagesSquare} title="Konsultasi Bimbingan" description={keterangan(gagal, content)}>
            {(gagal || bolehTambah || bimbingan.length > 0) && (
               <>
                  {gagal && (
                     <Button variant="outline" className="self-start" onClick={() => void refetch()}>
                        Coba lagi
                     </Button>
                  )}
                  {bolehTambah && (
                     <Button size="sm" className="self-start" onClick={() => setForm({})}>
                        <Plus aria-hidden="true" /> Tambah catatan
                     </Button>
                  )}
                  {bimbingan.length > 0 && (
                     <ul className="divide-y rounded-md border">
                        {bimbingan.map((item) => (
                           <BarisBimbingan
                              key={item.id}
                              data={item}
                              urlLampiran={`${url}/${item.id}/lampiran`}
                              menghapus={hapus.isPending}
                              onUbah={() => setForm({ data: item })}
                              onHapus={() => hapus.mutate(item.id)}
                           />
                        ))}
                     </ul>
                  )}
               </>
            )}
         </DetailSection>
         {form && (
            <FormBimbingan
               url={url}
               pembimbing={pembimbing}
               data={form.data}
               onClose={() => setForm(undefined)}
               onMuatUlang={() => void refetch()}
            />
         )}
      </Skeleton>
   );
}
