import CardForms from "@/components/card-forms";
import { Separator } from "@/components/ui/separator";
import { useAppForm } from "@/hooks/form";
import { lazy, useEffect } from "react";
import { defaultValues } from "../../utils";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { toast } from "sonner";
import { useSubmitData } from "@/hooks/use-submit-data";
import { mapFakultasToFormValues, transformFakultas, type Fakultas } from "@/lib/types/fakultas";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { decode } from "html-entities";

const endpoint = "/data-pelengkap/perguruan-tinggi/fakultas";

const DefaultForms = lazy(() =>
   import("../default-forms").then((module) => ({
      default: module.DefaultForms,
   })),
);

const InformasiForms = lazy(() =>
   import("../informasi-forms").then((module) => ({
      default: module.InformasiForms,
   })),
);

const PejabatForms = lazy(() =>
   import("../pejabat-forms").then((module) => ({
      default: module.PejabatForms,
   })),
);

export default function Index() {
   const { id_fakultas } = useParams();

   const form = useAppForm({
      defaultValues: defaultValues,
      onSubmit: ({ value }) => {
         resetServerErrors(form);

         const payload = transformFakultas({ ...value, pejabat: value.pejabat });

         onSubmit(payload);
      },
      onSubmitInvalid() {
         resetServerErrors(form);

         const InvalidInput = document.querySelector('[aria-invalid="true"]') as HTMLInputElement;
         InvalidInput?.focus();
         toast.error("Validasi gagal");
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: id_fakultas,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { isLoading, content } = useGetQueryDetail<Fakultas>({
      endpoint,
      id: id_fakultas,
   });

   useEffect(() => {
      const base = mapFakultasToFormValues(content);

      form.reset({
         ...base,
         pejabat: {
            dekan: { value: String(content.dekan?.dekan), label: joinNullable(content.dekan?.dekan, content.dekan?.nama_dekan) },
            wakil_dekan_1: {
               value: String(content.dekan?.wakil_dekan_1),
               label: joinNullable(content.dekan?.wakil_dekan_1, content.dekan?.nama_wakil_dekan_1),
            },
            wakil_dekan_2: {
               value: String(content.dekan?.wakil_dekan_2),
               label: joinNullable(content.dekan?.wakil_dekan_2, content.dekan?.nama_wakil_dekan_2),
            },
            wakil_dekan_3: {
               value: String(content.dekan?.wakil_dekan_3),
               label: joinNullable(content.dekan?.wakil_dekan_3, content.dekan?.nama_wakil_dekan_3),
            },
            wakil_dekan_4: {
               value: String(content.dekan?.wakil_dekan_4),
               label: joinNullable(content.dekan?.wakil_dekan_4, content.dekan?.nama_wakil_dekan_4),
            },
         },
         misi: decode(content.misi),
         visi: decode(content.visi),
      });
   }, [content, form]);

   return (
      <Skeleton loading={isLoading} name="data_pelengkap_perguruan_tinggi_fakultas_forms">
         <CardForms title="Fakultas" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_fakultas_forms_default_forms">
               <DefaultForms form={form} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_fakultas_forms_pejabat_forms">
               <PejabatForms form={form} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_fakultas_forms_informasi_forms">
               <InformasiForms form={form} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
