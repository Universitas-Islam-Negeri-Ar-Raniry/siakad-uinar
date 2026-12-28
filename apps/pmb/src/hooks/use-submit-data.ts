import type { AnyFormApi } from "@tanstack/react-form";
import type { QueryKey } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { queryClient } from "./queryClient";
import { usePostMutation } from "./use-post-mutation";
import { usePutMutation } from "./use-put-mutation";
import { resetServerErrors } from "./reset-server-errors";
import { applyServerErrors } from "./apply-server-errors";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { useState } from "react";
import { postFile } from "./use-post-file-mutation";

type FormFields = Record<string, string>;

type MutationError = {
   message?: string;
   errors?: FormFields;
};

type onSuccessCallbackProps = {
   success?: boolean;
   message?: string;
   data?: Record<string, string>;
   queryKey?: Array<QueryKey>;
};

/**
 * Berkas yang diunggah ke endpoint multipart terpisah setelah data utama tersimpan.
 * `files` dapat berupa fungsi agar bisa memakai respons simpan (misalnya id data baru).
 * Upload dilewati bila FormData tidak berisi berkas.
 */
type UploadConfig = {
   endpoint: string;
   files: FormData | ((response: onSuccessCallbackProps) => FormData);
};

export function useSubmitData<TFormData extends object = Record<string, unknown>>({
   id,
   form,
   formData,
   endpoint,
   refetchQuery,
   redirect = true,
   onSuccessCallback,
   uploads,
}: {
   id?: string;
   form?: AnyFormApi;
   formData?: TFormData;
   endpoint: string;
   refetchQuery?: Array<QueryKey>;
   redirect?: boolean;
   onSuccessCallback?: (response: onSuccessCallbackProps) => void;
   uploads?: UploadConfig[];
}) {
   const navigate = useNavigate();
   const isUpdate = Boolean(id);
   const [isUploading, setIsUploading] = useState(false);

   const mutationHook = isUpdate ? usePutMutation<TFormData | undefined, unknown> : usePostMutation<TFormData | undefined, unknown>;

   const { mutate, isPending: isMutating } = mutationHook(isUpdate ? `${endpoint}/${id}` : endpoint, (data) => ({ ...data }));

   const isPending = isMutating || isUploading;

   const runUploads = async (response: onSuccessCallbackProps) => {
      if (!uploads?.length) return;

      setIsUploading(true);

      try {
         for (const upload of uploads) {
            const files = typeof upload.files === "function" ? upload.files(response) : upload.files;
            const hasFile = [...files.values()].some((value) => value instanceof File && value.size > 0);

            if (!hasFile) continue;

            await postFile(upload.endpoint, files);
         }
      } finally {
         setIsUploading(false);
      }
   };

   const applyErrorsToForm = (errors?: FormFields) => {
      if (!form) return;

      resetServerErrors(form);
      applyServerErrors(form, errors || {});
   };

   const onSubmit = (customFormsData?: TFormData) => {
      const payload = { ...(formData ?? {}), ...(customFormsData ?? {}) } as TFormData;

      const saveData = () =>
         new Promise<onSuccessCallbackProps>((resolve, reject) => {
            mutate(payload, {
               onSuccess: async (response) => {
                  applyErrorsToForm(response?.errors);

                  if (response.success) {
                     try {
                        await runUploads(response);
                     } catch (error) {
                        const err = error as MutationError;
                        applyErrorsToForm(err?.errors);
                        reject(err?.message || "Data tersimpan, tetapi berkas gagal diunggah.");
                        return;
                     }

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
