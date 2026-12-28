import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { FieldSeparator } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";
import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useFormOptions } from "../component/use-form-options";
import { defaultValues, endpoint, transformCreatePayload, useWilayahOptions } from "../utils";
import { DefaultForms } from "./default-forms";
import { PeriodeForms } from "./section/periode-forms";

export default function Index() {
   const navigate = useNavigate();
   const { isLoading: isLoadingOptions, optionsPeriodeSiap, jenisProgramByPeriode, formOptions } = useFormOptions();
   const { optionsWilayah, isLoadingWilayah, setCariWilayah } = useWilayahOptions();

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit(transformCreatePayload(value));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
      redirect: false,
      // Langsung ke detail agar kode pendaftar yang baru terbit terlihat.
      onSuccessCallback: (response) => {
         const id = response.data?.id;
         navigate(id ? `${endpoint}/detail/${id}` : endpoint);
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions} name="pendaftar_forms">
            <CardForms title="Pendaftar" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <PeriodeForms form={form} optionsPeriodeSiap={optionsPeriodeSiap} jenisProgramByPeriode={jenisProgramByPeriode} />
               <FieldSeparator className="my-6" />
               <DefaultForms
                  form={form}
                  autoFocus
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
