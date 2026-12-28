import { useMutation, type QueryKey } from "@tanstack/react-query";
import { queryClient } from "./queryClient";
import keycloak from "@/middleware/keycloak";
import { BASE_URL } from "./apiClient";
import { gooeyToast } from "@/components/ui/goey-toaster";

export const useDeleteMutation = ({
   url,
   params,
   refetchQuery,
   onSuccessCallback,
}: {
   url: string;
   params?: Record<string, string>;
   refetchQuery?: Array<QueryKey>;
   onSuccessCallback?: (res: { message: string; success: boolean }) => void;
}) => {
   const mutation = useMutation({
      mutationFn: async (id: number | string) => {
         const queryString = params ? `?${new URLSearchParams(params).toString()}` : "";

         const response = await fetch(`${BASE_URL}${url}/${id}${queryString}`, {
            method: "DELETE",
            headers: {
               Authorization: `Bearer ${keycloak.token}`,
            },
         });

         if (!response.ok) {
            const errorData = await response.json();
            throw errorData.message || "Gagal menghapus data.";
         }

         return await response.json();
      },
   });

   const mutate = (id: number | string) => {
      const deleteData = () =>
         mutation.mutateAsync(id).then((response) => {
            const { success } = response;

            if (onSuccessCallback) {
               onSuccessCallback(response);
            }

            if (success && refetchQuery) {
               for (const queryKey of refetchQuery) {
                  queryClient.invalidateQueries({ queryKey, exact: false });
               }
            }

            return response;
         });

      gooeyToast.promise(deleteData(), {
         loading: "Menghapus...",
         success: "Data berhasil dihapus.",
         error: (err) => String(err),
         description: {
            // success: "Semua perubahan telah disinkronkan.",
            error: (err) => String(err),
         },
         timing: { displayDuration: 3000 },
      });
   };

   return { mutate, isPending: mutation.isPending };
};
