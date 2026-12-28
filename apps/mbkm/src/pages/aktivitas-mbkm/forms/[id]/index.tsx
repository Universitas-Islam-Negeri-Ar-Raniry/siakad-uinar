import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { mapAktivitasMbkmToFormValues, type AktivitasMbkm } from "@/lib/types/aktivitas_mbkm";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { decode } from "html-entities";
import { lazy, useCallback, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload, uploadFilePendukung, type ContentOptions, type MahasiswaOption } from "../../utils";

const DataAktivitas = lazy(() => import("../component/data-aktivitas"));
const InstansiTujuan = lazy(() => import("../component/instansi-tujuan"));
const RincianAktivitas = lazy(() => import("../component/rincian-aktivitas"));

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<AktivitasMbkm>({
      endpoint,
      id,
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
      uploads: [
         uploadFilePendukung(
            () => id,
            () => form.getFieldValue("file_pendukung"),
         ),
      ],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   // Label mahasiswa tersimpan, karena opsi mahasiswa hanya dimuat lewat pencarian.
   const selectedMahasiswa = useMemo<MahasiswaOption | null>(() => {
      const riwayat = contentDetail?.riwayat_pendidikan;
      if (!contentDetail?.id_riwayat_pendidikan || !riwayat) return null;

      return { id: contentDetail.id_riwayat_pendidikan, nim: riwayat.nim, mahasiswa: riwayat.mahasiswa };
   }, [contentDetail]);

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapAktivitasMbkmToFormValues(contentDetail),
            capaian_dan_materi: decode(contentDetail?.capaian_dan_materi),
            file_pendukung: null,
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="aktivitas_mbkm_forms">
         <CardForms title="Aktivitas MBKM" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="aktivitas_mbkm_forms_data_aktivitas">
               <DataAktivitas form={form} contentOptions={contentOptions} selectedMahasiswa={selectedMahasiswa} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="aktivitas_mbkm_forms_instansi_tujuan">
               <InstansiTujuan form={form} contentOptions={contentOptions} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="aktivitas_mbkm_forms_rincian_aktivitas">
               <RincianAktivitas
                  form={form}
                  linkFilePendukung={contentDetail?.link_file_pendukung}
                  namaFilePendukung={contentDetail?.file_pendukung}
               />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
