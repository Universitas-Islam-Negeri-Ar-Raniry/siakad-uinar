import CardForms from "@/components/card-forms";
import { Separator } from "@/components/ui/separator";
import { useAppForm } from "@/hooks/form";
import { lazy } from "react";
import { defaultValues } from "../utils";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { toast } from "sonner";
import { useSubmitData } from "@/hooks/use-submit-data";
import { transformFakultas } from "@/lib/types/fakultas";
import { BoneSuspense } from "boneyard-js/react";

const endpoint = "/data-pelengkap/perguruan-tinggi/fakultas";

const DefaultForms = lazy(() =>
   import("./default-forms").then((module) => ({
      default: module.DefaultForms,
   })),
);

const InformasiForms = lazy(() =>
   import("./informasi-forms").then((module) => ({
      default: module.InformasiForms,
   })),
);

const PejabatForms = lazy(() =>
   import("./pejabat-forms").then((module) => ({
      default: module.PejabatForms,
   })),
);

export default function Index() {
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
      endpoint,
      refetchQuery: [[endpoint]],
      form,
   });

   return (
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
   );
}
