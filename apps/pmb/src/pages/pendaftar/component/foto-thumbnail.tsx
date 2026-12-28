import keycloak from "@/middleware/keycloak";
import { Skeleton } from "boneyard-js/react";
import { UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { endpoint } from "../utils";

/** Pas foto pendaftar; dimuat lewat fetch karena rutenya memerlukan token. */
export default function FotoThumbnail({ id, ada }: Readonly<{ id: string; ada: boolean }>) {
   const [url, setUrl] = useState<string | null>(null);
   const [gagal, setGagal] = useState(false);
   const memuat = ada && !url && !gagal;

   useEffect(() => {
      if (!ada) return;
      let aktif = true;
      let objectUrl: string | null = null;
      const muat = async () => {
         try {
            if (keycloak.refreshToken) await keycloak.updateToken(30);
            const response = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${endpoint}/foto/${id}`, {
               headers: keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {},
            });
            if (!response.ok) throw new Error(`Foto gagal dimuat (${response.status}).`);
            const imageUrl = URL.createObjectURL(await response.blob());
            if (aktif) {
               objectUrl = imageUrl;
               setUrl(imageUrl);
            } else {
               URL.revokeObjectURL(imageUrl);
            }
         } catch {
            if (aktif) setGagal(true);
         }
      };
      void muat();
      return () => {
         aktif = false;
         if (objectUrl) URL.revokeObjectURL(objectUrl);
      };
   }, [ada, id]);

   return (
      <Skeleton loading={memuat} name="pendaftar_foto_thumbnail">
         <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
            {url ? (
               <img src={url} alt="Pas foto pendaftar" className="size-full object-cover" />
            ) : (
               <>
                  <span className="sr-only">{gagal ? "Foto tidak tersedia" : "Pas foto belum diunggah"}</span>
                  <UserRound className="size-5 text-muted-foreground" aria-hidden />
               </>
            )}
         </div>
      </Skeleton>
   );
}
