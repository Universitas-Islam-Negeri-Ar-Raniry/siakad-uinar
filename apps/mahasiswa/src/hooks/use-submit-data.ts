import type { AnyFormApi } from "@tanstack/react-form";
import type { QueryKey } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { queryClient } from "./queryClient";
import { usePostMutation } from "./use-post-mutation";
import { usePutMutation } from "./use-put-mutation";
import { resetServerErrors } from "./reset-server-errors";
import { applyServerErrors } from "./apply-server-errors";
import { postFile } from "./use-post-file-mutation";
import { gooeyToast } from "@/components/ui/goey-toaster";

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
 * Upload berkas setelah data utama tersimpan. `endpoint` dan `files` dapat berupa fungsi yang menerima
 * response simpan, misalnya untuk memakai ID data baru. Upload dilewati bila tidak ada berkas yang dipilih.
 */
type UploadConfig = {
   endpoint: string | ((response: onSuccessCallbackProps) => string);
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

   const applyErrorsToForm = (errors?: FormFields) => {
      if (!form) return;

      resetServerErrors(form);
      applyServerErrors(form, errors || {});
   };

   const onSubmit = (customFormsData?: TFormData) => {
      const payload = { ...(formData ?? {}), ...(customFormsData ?? {}) } as TFormData;

      const saveData = async (): Promise<onSuccessCallbackProps> => {
         try {
            // 1. Simpan data utama.
            const response = (await (isUpdate
               ? putMutation.mutateAsync(payload)
               : postMutation.mutateAsync(payload))) as onSuccessCallbackProps & MutationError;

            applyErrorsToForm(response?.errors);

            if (!response.success) {
               throw new Error(response.message || "Gagal menyimpan data.");
            }

            // 2. Upload berkas secara berurutan.
            if (uploads?.length) {
               setIsUploading(true);

               try {
                  for (const upload of uploads) {
                     const files = typeof upload.files === "function" ? upload.files(response) : upload.files;
                     const hasFile = [...files.values()].some((value) => value instanceof File && value.size > 0);

                     if (!hasFile) continue;

                     const uploadEndpoint = typeof upload.endpoint === "function" ? upload.endpoint(response) : upload.endpoint;

                     await postFile(uploadEndpoint, files);
                  }
               } finally {
                  setIsUploading(false);
               }
            }

            // 3. Muat ulang data setelah seluruh proses berhasil.
            if (refetchQuery) {
               for (const queryKey of refetchQuery) {
                  queryClient.refetchQueries({ queryKey, exact: false });
                  queryClient.invalidateQueries({ queryKey, exact: false });
               }
            }

            onSuccessCallback?.(response);

            if (redirect) navigate(endpoint);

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

      gooeyToast.promise(saveData(), {
         loading: "Menyimpan...",
         success: "Berhasil disimpan",
         error: (err) => (err instanceof Error ? err.message : String(err)),
         description: {},
         timing: { displayDuration: 3000 },
      });
   };

   return { onSubmit, isPending };
}
