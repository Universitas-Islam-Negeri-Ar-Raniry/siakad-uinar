import keycloak from "@/middleware/keycloak";
import { BASE_URL } from "./apiClient";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "./queryClient";

export const usePutMutation = <TData, TTransformed = TData>(url: string, transformData?: (data: TData) => TTransformed) => {
   return useMutation({
      mutationFn: async (data: TData) => {
         const transformed = transformData ? transformData(data) : (data as unknown as TTransformed);
         const response = await fetch(`${BASE_URL}${url}`, {
            method: "PUT",
            headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${keycloak.token}`,
               "x-role": "",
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
