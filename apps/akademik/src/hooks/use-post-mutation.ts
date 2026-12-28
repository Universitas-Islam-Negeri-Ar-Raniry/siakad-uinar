import keycloak from "@/middleware/keycloak";
import { useMutation } from "@tanstack/react-query";
import { BASE_URL } from "./apiClient";
import { queryClient } from "./queryClient";

export const usePostMutation = <TData, TTransformed = TData>(url: string, transformData?: (data: TData) => TTransformed) => {
   return useMutation({
      mutationFn: async (data: TData) => {
         const transformed = transformData ? transformData(data) : (data as unknown as TTransformed);
         const response = await fetch(`${BASE_URL}${url}`, {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${keycloak.token}`,
            },
            body: JSON.stringify({ ...transformed }),
         });

         if (!response.ok) {
            throw await response.json();
         }

         return await response.json();
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: [url], exact: false });
      },
   });
};
