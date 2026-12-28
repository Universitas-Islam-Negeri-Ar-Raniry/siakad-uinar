import { useMutation } from "@tanstack/react-query";
import { BASE_URL } from "./apiClient";
import { queryClient } from "./queryClient";
import keycloak from "@/middleware/keycloak";

export const postFile = async (url: string, data: FormData) => {
   const response = await fetch(`${BASE_URL}${url}`, {
      method: "POST",
      headers: {
         Authorization: `Bearer ${keycloak.token}`,
      },
      body: data,
   });

   const result = await response.json();

   if (!response.ok) {
      throw result;
   }

   queryClient.invalidateQueries({
      queryKey: [url],
      exact: false,
   });

   return result;
};

export const usePostFileMutation = (url: string) => {
   return useMutation({
      mutationFn: (data: FormData) => postFile(url, data),
   });
};
