import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { FieldSeparator } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { mapPendaftarToFormValues } from "@/lib/types/pendaftar";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { tujuanKembali } from "@/lib/tujuan-kembali";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useFormOptions } from "../../component/use-form-options";
import { defaultValues, endpoint, transformUpdatePayload, useWilayahOptions, type PendaftarDetail } from "../../utils";
import { DefaultForms } from "../default-forms";
import { RingkasanPendaftaran } from "../section/ringkasan-pendaftaran";

export default function Index() {
   const { id } = useParams();
   const navigate = useNavigate();
   // Dibuka dari halaman lain (mis. detail registrasi ulang): kembali dan simpan mengarah ke sana.
   const kembali = tujuanKembali(useSearchParams()[0].get("kembali"));

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PendaftarDetail>({
      endpoint,
      id,
   });

   const { isLoading: isLoadingOptions, formOptions } = useFormOptions();
   const { optionsWilayah, isLoadingWilayah, setCariWilayah } = useWilayahOptions(contentDetail?.wilayah);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit(transformUpdatePayload(value));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
      ...(kembali
         ? {
              redirect: false,
              onSuccessCallback: (res) => {
                 if (res.success) navigate(kembali);
              },
           }
         : {}),
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapPendaftarToFormValues(contentDetail),
            id_kebutuhan_khusus: contentDetail.kebutuhan_khusus_pendaftar.flatMap((item) =>
               item.kebutuhan_khusus ? [String(item.kebutuhan_khusus.id)] : [],
            ),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="pendaftar_forms">
            <CardForms title="Pendaftar" endpoint={kembali ?? endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <RingkasanPendaftaran content={contentDetail} />
               <FieldSeparator className="my-6" />
               <DefaultForms
                  form={form}
                  autoFocus={false}
                  {...formOptions}
                  optionsWilayah={optionsWilayah}
                  isLoadingWilayah={isLoadingWilayah}
                  onSearchWilayah={setCariWilayah}
               />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
