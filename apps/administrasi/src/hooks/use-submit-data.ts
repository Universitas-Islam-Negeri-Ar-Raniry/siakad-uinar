import type { AnyFormApi } from "@tanstack/react-form";
import type { QueryKey } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { queryClient } from "./queryClient";
import { usePostMutation } from "./use-post-mutation";
import { usePutMutation } from "./use-put-mutation";
import { resetServerErrors } from "./reset-server-errors";
import { applyServerErrors } from "./apply-server-errors";
import { gooeyToast } from "@/components/ui/goey-toaster";

type FormData = Record<string, string>;

type MutationError = {
   message?: string;
   errors?: FormData;
};

type onSuccessCallbackProps = {
   success?: boolean;
   message?: string;
   data?: Record<string, string>;
   queryKey?: Array<QueryKey>;
};

export function useSubmitData<TFormData extends object = Record<string, unknown>>({
   id,
   form,
   formData,
   endpoint,
   refetchQuery,
   redirect = true,
   onSuccessCallback,
}: {
   id?: string;
   form?: AnyFormApi;
   formData?: TFormData;
   endpoint: string;
   refetchQuery?: Array<QueryKey>;
   redirect?: boolean;
   onSuccessCallback?: (response: onSuccessCallbackProps) => void;
}) {
   const navigate = useNavigate();
   const isUpdate = Boolean(id);

   const mutationHook = isUpdate ? usePutMutation<TFormData | undefined, unknown> : usePostMutation<TFormData | undefined, unknown>;

   const { mutate, isPending } = mutationHook(isUpdate ? `${endpoint}/${id}` : endpoint, (data) => ({ ...data }));

   const applyErrorsToForm = (errors?: FormData) => {
      if (!form) return;

      resetServerErrors(form);
      applyServerErrors(form, errors || {});
   };

   const onSubmit = (customFormsData?: TFormData) => {
      const payload = { ...(formData ?? {}), ...(customFormsData ?? {}) } as TFormData;

      const saveData = () =>
         new Promise<onSuccessCallbackProps>((resolve, reject) => {
            mutate(payload, {
               onSuccess: (response) => {
                  applyErrorsToForm(response?.errors);

                  if (response.success) {
                     if (refetchQuery) {
                        for (const queryKey of refetchQuery) {
                           queryClient.refetchQueries({ queryKey, exact: false });
                           queryClient.invalidateQueries({ queryKey, exact: false });
                        }
                     }

                     if (onSuccessCallback) {
                        onSuccessCallback(response);
                     }

                     if (redirect) navigate(endpoint);
                  }

                  resolve(response);
               },
               onError: (error: Error | MutationError) => {
                  const err = error as MutationError;
                  applyErrorsToForm(err?.errors);
                  reject(err?.message || error.message);
               },
            });
         });

      gooeyToast.promise(saveData(), {
         loading: "Menyimpan...",
         success: "Berhasil disimpan",
         error: (err) => String(err),
         description: {
            // success: "Semua perubahan telah disinkronkan.",
            // error: (err) => String(err),
         },
         timing: { displayDuration: 3000 },
      });
   };

   return { onSubmit, isPending };
}
