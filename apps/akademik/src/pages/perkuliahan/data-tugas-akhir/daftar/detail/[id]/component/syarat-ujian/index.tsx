import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { AturanTugasAkhir } from "@/lib/types/aturan_tugas_akhir";
import { endpoint } from "../../../../utils";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DataTable } from "@/components/data-table";
import type { SyaratTugasAkhir } from "@/lib/types/syarat_tugas_akhir";
import { defineColumns } from "@/lib/define-columns";
import { useGetQuery } from "@/hooks/use-get-query";
import type { LampiranSyaratUjianTa } from "@/lib/types/lampiran_syarat_ujian_ta";
import { useState, type ChangeEvent } from "react";
import { usePostFileMutation } from "@/hooks/use-post-file-mutation";
import { createFormData } from "@/hooks/create-formdata";
import { queryClient } from "@/hooks/queryClient";
import { gooeyToast } from "@/components/ui/goey-toaster";
import SyaratUploadButton from "./syarat-upload-button";
import { useIsOperator } from "@/lib/akses-operator";
import { DialogKeputusan, TombolKeputusan, type TujuanKeputusan } from "../keputusan";
import { keputusanDilihat } from "../../../../syarat";
import StatusPeriksaBadge from "../status-periksa";
import { formatTanggalID } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";

export default function Index({ contentDetail }: { contentDetail: TugasAkhir }) {
   const { content: aturanTugasAkhir, isLoading: isLoadingSyarat } = useGetQueryDetail<AturanTugasAkhir>({
      endpoint: `${endpoint}/syarat-ujian/syarat-tugas-akhir`,
      params: {
         id_tugas_akhir: String(contentDetail?.id),
      },
   });

   const { results: daftarLampiran, isLoading: isLoadingLampiran } = useGetQuery<LampiranSyaratUjianTa>({
      endpoint: `${endpoint}/syarat-ujian/lampiran`,
      usePagination: false,
      params: {
         id_tugas_akhir: String(contentDetail?.id),
      },
   });

   const isOperator = useIsOperator();
   const [uploading, setUploading] = useState<string | null>(null);
   const [tujuan, setTujuan] = useState<TujuanKeputusan>();

   const { mutateAsync: mutateUploadFileLampiranSyaratUjian } = usePostFileMutation(`${endpoint}/syarat-ujian/upload-file-lampiran`);

   const handlePutuskan = (keputusan: TujuanKeputusan["keputusan"], syarat: SyaratTugasAkhir, lampiran: LampiranSyaratUjianTa) => {
      setTujuan({
         keputusan,
         nama: syarat.referensi_tugas_akhir.nama,
         url: `${endpoint}/syarat-ujian/lampiran`,
         sebelumnya: keputusanDilihat(lampiran.is_valid, lampiran.catatan),
         refetch: [`${endpoint}/syarat-ujian/lampiran`],
         payload: {
            id_tugas_akhir: String(contentDetail?.id),
            id_syarat_tugas_akhir: lampiran.id_syarat_tugas_akhir,
            file_name: String(lampiran.file_name),
         },
      });
   };

   const handleUploadSyaratUjian = async (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.currentTarget;
      const file = input.files?.[0];
      if (!file) return;

      const idSyaratTugasAkhir = input.dataset.idSyaratTugasAkhir ?? "";
      if (!idSyaratTugasAkhir) return;

      if (uploading !== null) {
         input.value = "";
         return;
      }

      setUploading(idSyaratTugasAkhir);

      try {
         const formData = createFormData({
            id_tugas_akhir: String(contentDetail?.id),
            id_syarat_tugas_akhir: idSyaratTugasAkhir,
            file_lampiran: file,
         });

         await mutateUploadFileLampiranSyaratUjian(formData);
         queryClient.invalidateQueries({ queryKey: [`${endpoint}/syarat-ujian/lampiran`] });
         gooeyToast.success("Berkas berhasil diunggah.");
      } catch (error) {
         const message =
            error && typeof error === "object" && "message" in error ? String((error as { message?: unknown }).message ?? "") : "";
         gooeyToast.error(message || "Gagal mengunggah berkas.");
      } finally {
         setUploading(null);
         input.value = "";
      }
   };

   return (
      <>
         <Skeleton loading={isLoadingSyarat || isLoadingLampiran} name="data_table">
            {aturanTugasAkhir?.tahap_aturan_tugas_akhir?.map((item) => {
               return (
                  <FieldSet className="mt-4" key={item.id}>
                     <FieldLegend>{item?.tahap_tugas_akhir?.nama}</FieldLegend>
                     <FieldGroup className="gap-3">
                        <DataTable
                           usePagination={false}
                           total={item?.syarat_tugas_akhir?.length ?? 0}
                           data={item?.syarat_tugas_akhir ?? []}
                           columns={columns(
                              contentDetail.id,
                              daftarLampiran,
                              uploading,
                              isOperator ? undefined : handleUploadSyaratUjian,
                              handlePutuskan,
                           )}
                        />
                     </FieldGroup>
                  </FieldSet>
               );
            })}
         </Skeleton>
         {tujuan && <DialogKeputusan tujuan={tujuan} onClose={() => setTujuan(undefined)} />}
      </>
   );
}

const columns = (
   idTugasAkhir: string,
   daftarLampiran: LampiranSyaratUjianTa[],
   uploading: string | null,
   handleUploadSyaratUjian: ((event: ChangeEvent<HTMLInputElement>) => void) | undefined,
   onPutuskan: (keputusan: TujuanKeputusan["keputusan"], syarat: SyaratTugasAkhir, lampiran: LampiranSyaratUjianTa) => void,
) =>
   defineColumns<SyaratTugasAkhir>()([
      {
         header: "no",
         meta: { className: "text-center" },
         cell: ({ row }) => row.index + 1,
      },
      {
         header: "syarat ujian",
         accessorKey: "referensi_tugas_akhir.nama",
      },
      {
         header: "keterangan",
         accessorKey: "keterangan",
      },
      {
         header: "file upload",
         cell: ({ row }) => {
            const { original } = row;

            if (original?.upload_berkas === "IYA") {
               const data = daftarLampiran.find((e) => e?.id_syarat_tugas_akhir === original?.id);

               return (
                  <SyaratUploadButton
                     idTugasAkhir={idTugasAkhir}
                     idSyaratTugasAkhir={original.id}
                     data={data}
                     uploading={uploading === original.id}
                     disabled={uploading !== null}
                     onUpload={handleUploadSyaratUjian}
                  />
               );
            }
         },
      },
      {
         header: "tanggal validasi",
         cell: ({ row }) => {
            const { original } = row;

            const data = daftarLampiran.find((e) => e?.id_syarat_tugas_akhir === original?.id);

            return data?.tanggal_validasi ? formatTanggalID(data.tanggal_validasi) : "";
         },
      },
      {
         header: "status",
         cell: ({ row }) => {
            const data = daftarLampiran.find((e) => e?.id_syarat_tugas_akhir === row.original.id);

            if (!data) return row.original.upload_berkas === "IYA" ? "Belum diunggah" : "";

            return <StatusPeriksaBadge nilai={data.is_valid} catatan={data.catatan} labelSetuju="Valid" labelTolak="Perlu Diperbaiki" />;
         },
      },
      {
         header: "pemeriksaan",
         meta: { className: "text-center w-24" },
         cell: ({ row }) => {
            const { original } = row;
            const data = daftarLampiran.find((e) => e?.id_syarat_tugas_akhir === original.id);

            return (
               data && (
                  <TombolKeputusan
                     nilai={data.is_valid}
                     catatan={data.catatan}
                     onPilih={(keputusan) => onPutuskan(keputusan, original, data)}
                  />
               )
            );
         },
      },
   ]);
