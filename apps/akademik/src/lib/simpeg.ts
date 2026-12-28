import { gooeyToast } from "@/components/ui/goey-toaster";
import keycloak from "@/middleware/keycloak";
import { useQuery } from "@tanstack/react-query";

export interface PegawaiResponse {
   nama: string;
   id: string;
   statusAktif?: {
      isActive?: boolean;
   };
   kontak?: {
      emailUinar?: string;
      noHp?: string;
   };
}

interface DaftarPegawaiResponse {
   daftarPegawai?: {
      pegawai?: PegawaiResponse[];
   };
}

interface GraphQLResponse<T> {
   data?: T;
   errors?: { message?: string }[];
}

const getAuthHeaders = async (): Promise<Record<string, string>> => {
   if (keycloak?.token) {
      if (keycloak.isTokenExpired()) {
         await keycloak.updateToken(30);
      }
      return { Authorization: `Bearer ${keycloak.token}` };
   }
   return {};
};

async function fetchGraphQL<T>(query: string, variables: Record<string, unknown> = {}): Promise<T | undefined> {
   const headers = await getAuthHeaders();

   const response = await fetch(import.meta.env.VITE_API_SIMPEG, {
      method: "POST",
      headers: {
         "Content-Type": "application/json",
         ...headers,
      },
      body: JSON.stringify({
         query,
         variables,
      }),
   });

   if (!response.ok) {
      const message = "Network response tidak valid";

      gooeyToast.error(String(message), {
         preset: "snappy",
         timing: {
            displayDuration: 3000,
         },
      });
      throw new Error(message);
   }

   const json: GraphQLResponse<T> = await response.json();

   if (json.errors) {
      gooeyToast.error(String(json.errors[0]?.message || "GraphQL error"), {
         preset: "snappy",
         timing: {
            displayDuration: 3000,
         },
      });
   }

   return json.data;
}

export const useCariPegawai = (query: string | undefined) => {
   return useQuery({
      queryKey: ["pegawai", query],
      queryFn: async () => {
         const data = await fetchGraphQL<DaftarPegawaiResponse>(
            `
            query Pegawai($filter: PegawaiFilterInput) {
               daftarPegawai(filter: $filter) {
                  pegawai {
                     nama
                     id
                     statusAktif {
                        isActive
                     }
                     kontak {
                        emailUinar
                        noHp
                     }
                  }
               }
            }
            `,
            {
               filter: {
                  searchString: query,
               },
            },
         );

         const daftarPegawai = data?.daftarPegawai?.pegawai ?? [];

         return daftarPegawai.filter((pegawai) => pegawai?.statusAktif?.isActive === true);
      },
      enabled: !!query,
   });
};
