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
type FormDataErrors = Record<string, string>;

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
   uploads,
   onSuccessCallback,
}: {
   id?: string;
   form?: AnyFormApi;
   formData?: TFormData;
   endpoint: string;
   refetchQuery?: Array<QueryKey>;
   redirect?: boolean;
   uploads?: UploadConfig[];
   onSuccessCallback?: (response: onSuccessCallbackProps) => void;
}) {
   const navigate = useNavigate();
   const [isUploading, setIsUploading] = useState(false);

   const isUpdate = Boolean(id);

   // Kedua hook dipanggil secara unconditional sesuai Rules of Hooks.
   const postMutation = usePostMutation<TFormData | undefined, unknown>(endpoint, (data) => ({ ...data }));

   const putMutation = usePutMutation<TFormData | undefined, unknown>(`${endpoint}/${id}`, (data) => ({ ...data }));

   const isPending = postMutation.isPending || putMutation.isPending || isUploading;

   const applyErrorsToForm = (errors?: FormDataErrors) => {
      if (!form) return;

      resetServerErrors(form);
      applyServerErrors(form, errors || {});
   };

   const onSubmit = (customFormsData?: TFormData) => {
      const payload = {
         ...(formData ?? {}),
         ...(customFormsData ?? {}),
      } as TFormData;

      const saveData = async (): Promise<onSuccessCallbackProps> => {
         try {
            // 1. Simpan data utama.
            const response = (await (isUpdate
               ? putMutation.mutateAsync(payload)
               : postMutation.mutateAsync(payload))) as onSuccessCallbackProps;

            applyErrorsToForm((response as onSuccessCallbackProps & MutationError)?.errors);

            if (!response.success) {
               throw new Error(response.message || "Gagal menyimpan data.");
            }

            // 2. Upload seluruh file secara sequential.
            if (uploads?.length) {
               setIsUploading(true);

               try {
                  for (const upload of uploads) {
                     const files = typeof upload.files === "function" ? upload.files(response) : upload.files;

                     // Jika tidak ada file, lewati upload.
                     const hasFile = [...files.values()].some((value) => value instanceof File && value.size > 0);

                     if (!hasFile) continue;

                     await postFile(upload.endpoint, files);
                  }
               } finally {
                  setIsUploading(false);
               }
            }

            // 3. Refetch query setelah semua proses berhasil.
            if (refetchQuery) {
               for (const queryKey of refetchQuery) {
                  await queryClient.invalidateQueries({
                     queryKey,
                     exact: false,
                  });
               }
            }

            // 4. Callback setelah seluruh proses selesai.
            onSuccessCallback?.(response);

            // 5. Redirect jika diperlukan.
            if (redirect) {
               navigate(endpoint);
            }

            return response;
         } catch (error) {
            setIsUploading(false);

            const err = error as MutationError;

            if (err?.errors) {
               applyErrorsToForm(err.errors);
            }

            throw new Error(err?.message || "Terjadi kesalahan saat menyimpan data.", { cause: error });
         }
      };

      return gooeyToast.promise(saveData(), {
         loading: "Menyimpan...",
         success: "Berhasil disimpan",
         error: (err) => String(err),
         description: {
            // success: "Semua perubahan telah disinkronkan.",
            // error: (err) => String(err),
         },
         timing: {
            displayDuration: 3000,
         },
      });
   };

   return {
      onSubmit,
      isPending,
   };
}
