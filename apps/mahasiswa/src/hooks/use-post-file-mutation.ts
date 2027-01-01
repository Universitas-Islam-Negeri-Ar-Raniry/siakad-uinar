import keycloak from "@/middleware/keycloak";
import { BASE_URL } from "./apiClient";
import { queryClient } from "./queryClient";

/** Upload multipart; Content-Type tidak di-set agar browser mengisi boundary FormData sendiri. */
export const postFile = async (url: string, data: FormData, method: "POST" | "PUT" = "POST") => {
   const response = await fetch(`${BASE_URL}${url}`, {
      method,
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
