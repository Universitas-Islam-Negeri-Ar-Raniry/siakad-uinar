import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload } from "../../utils";
import { modules } from "@/lib/module";
import { penggunaModuleAksesFormDefaults } from "@/lib/types/pengguna_module_akses";
import { lazy, useCallback, useEffect, useRef } from "react";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { mapPenggunaToFormValues, type Pengguna } from "@/lib/types/pengguna";

const DefaultForms = lazy(() =>
   import("../default-forms").then((module) => ({
      default: module.DefaultForms,
   })),
);

const ModuleForms = lazy(() =>
   import("../module-forms").then((module) => ({
      default: module.ModuleForms,
   })),
);

const ProgramStudiForms = lazy(() =>
   import("../program-studi-forms").then((module) => ({
      default: module.ProgramStudiForms,
   })),
);

export default function Index() {
   const { username } = useParams();
   const loadedUsername = useRef<string | undefined>(undefined);

   const { content, isLoading } = useGetQueryDetail<Pengguna>({
      endpoint,
      id: username,
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({ ...transformPayload(value) });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: username,
      form,
      endpoint,
      // Detail memakai kunci sendiri; tanpa ini, form yang dibuka lagi bisa berisi akses lama.
      refetchQuery: [[endpoint], [`${endpoint}/${username}`]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoading || !username || content.username !== username || loadedUsername.current === username) {
         return;
      }

      const savedModuleSlugs = new Set((content.pengguna_module_akses ?? []).map((item) => item.module_slug));

      form.reset(
         {
            ...defaultValues,
            ...mapPenggunaToFormValues(content),
            pengguna_module_akses: modules.map((item) => ({
               ...penggunaModuleAksesFormDefaults,
               module_slug: item.id,
               checked: savedModuleSlugs.has(item.id),
               id: item.id,
               title: item.title,
               description: item.description,
            })),
            pengguna_program_studi: (content.pengguna_program_studi ?? []).map((item) => item.id_program_studi),
         },
         { keepDefaultValues: true },
      );
      loadedUsername.current = username;
   }, [content, form, isLoading, username]);

   return (
      <Skeleton loading={isLoading} name="pengguna_forms">
         <CardForms title="Pengguna" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="pengguna_forms_default_forms">
               <DefaultForms form={form} disable_input={Boolean(username)} />
            </BoneSuspense>
            <BoneSuspense name="pengguna_forms__module_forms">
               <ModuleForms form={form} />
            </BoneSuspense>
            <BoneSuspense name="pengguna_forms_program_studi">
               <ProgramStudiForms form={form} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
