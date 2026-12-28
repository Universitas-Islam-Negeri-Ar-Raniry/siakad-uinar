import keycloak from "@/middleware/keycloak";

export const postFile = async (url: string, data: FormData) => {
   const response = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${url}`, {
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

   return result;
};
