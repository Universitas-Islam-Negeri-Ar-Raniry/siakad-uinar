import { DetailSection } from "@/components/section-panel";
import { Button } from "@/components/ui/button";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { refreshTokenIfNeeded } from "@/hooks/apiClient";
import { createFormData } from "@/hooks/create-formdata";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { postFile } from "@/hooks/use-post-file-mutation";
import { Skeleton } from "boneyard-js/react";
import { FileCheck } from "lucide-react";
import { useState } from "react";
import { endpoint, masalahBerkas, type DaftarSyaratUjian } from "../utils";
import { BarisSyarat } from "./baris-syarat";

const PETUNJUK = "Satu berkas untuk tiap syarat: PDF, DOCX, XLSX, JPG, atau PNG, maksimal 10 MB.";

const keterangan = (gagal: boolean, kosong: boolean, aktif?: boolean) => {
   if (gagal) return "Syarat ujian gagal dimuat.";
   if (kosong) return "Belum ada syarat yang perlu diunggah untuk tugas akhir ini.";

   return aktif ? PETUNJUK : "Tugas akhir ini tidak aktif, jadi berkas tidak bisa diunggah lagi.";
};

export function SyaratUjian({ idTugasAkhir }: Readonly<{ idTugasAkhir: string }>) {
   const url = `${endpoint}/${idTugasAkhir}/syarat-ujian`;
   const [mengunggah, setMengunggah] = useState<string | null>(null);
   // Hasil pemeriksaan berubah dari aplikasi Akademik, jadi selalu diambil ulang saat halaman dibuka.
   const { content, isLoading, error, refetch } = useGetQueryDetail<DaftarSyaratUjian>({
      endpoint: url,
      forceEnable: true,
      options: { staleTime: 0 },
   });

   const tahap = content.tahap ?? [];
   const kosong = tahap.length === 0;
   const gagal = Boolean(error) && kosong;

   const kirim = async (idSyarat: string, berkas: File) => {
      const masalah = masalahBerkas(berkas);

      if (masalah) throw new Error(masalah);

      setMengunggah(idSyarat);

      try {
         await refreshTokenIfNeeded();
         await postFile(`${url}/${idSyarat}`, createFormData({ berkas }));
      } catch (err) {
         // Proksi bisa menjawab selain JSON, misalnya saat berkas ditolak sebelum sampai ke layanan.
         const pesan = err instanceof Error ? undefined : (err as { message?: string } | null)?.message;
         throw new Error(pesan ?? "Periksa koneksi internet Anda, lalu coba lagi.", { cause: err });
      } finally {
         // Juga setelah gagal: penolakan 409 berarti statusnya sudah berubah.
         await refetch();
         setMengunggah(null);
      }
   };

   const unggah = (idSyarat: string, berkas: File) =>
      gooeyToast.promise(kirim(idSyarat, berkas), {
         loading: "Mengunggah...",
         success: "Berkas terunggah dan menunggu diperiksa",
         error: (err) => (err instanceof Error ? err.message : String(err)),
         description: {},
         timing: { displayDuration: 4000 },
      });

   return (
      <Skeleton loading={isLoading} name="akademik_aktivitas_dan_prestasi_detail">
         <DetailSection icon={FileCheck} title="Syarat Ujian" description={keterangan(gagal, kosong, content.aktif)}>
            {gagal && (
               <Button variant="outline" className="self-start" onClick={() => void refetch()}>
                  Coba lagi
               </Button>
            )}
            {!kosong &&
               tahap.map((item) => (
                  <div key={item.id} className="space-y-2">
                     <h4 className="text-sm font-medium">{item.nama}</h4>
                     {item.alasan_terkunci && <p className="text-muted-foreground text-sm">{item.alasan_terkunci}</p>}
                     <ul className="divide-y rounded-md border">
                        {item.syarat.map((syarat) => (
                           <BarisSyarat
                              key={syarat.id}
                              syarat={syarat}
                              urlBerkas={`${url}/${syarat.id}/berkas`}
                              mengunggah={mengunggah === syarat.id}
                              terkunci={mengunggah !== null}
                              onUnggah={(berkas) => unggah(syarat.id, berkas)}
                           />
                        ))}
                     </ul>
                  </div>
               ))}
         </DetailSection>
      </Skeleton>
   );
}
