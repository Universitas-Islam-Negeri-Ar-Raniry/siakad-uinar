import keycloak from "@/middleware/keycloak";
import { useEffect, useState } from "react";
import { endpoint } from "../../../utils";

/** Ambil pas foto dengan token Keycloak; foto tidak punya tautan publik. `versi` memaksa muat ulang setelah diganti. */
export function useGambarFoto(idPendaftar: string, versi: string | null) {
   const [hasil, setHasil] = useState<{ versi: string; url: string | null; gagal: boolean } | null>(null);

   useEffect(() => {
      if (!versi) return;
      let aktif = true;
      let url: string | null = null;
      const muat = async () => {
         try {
            // Tanpa refresh token (mode bypass auth, Keycloak tidak di-init) updateToken melempar error.
            if (keycloak.refreshToken) await keycloak.updateToken(30);
            const res = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${endpoint}/foto/${idPendaftar}`, {
               headers: keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {},
            });
            if (!res.ok) throw new Error(String(res.status));
            url = URL.createObjectURL(await res.blob());
            if (aktif) setHasil({ versi, url, gagal: false });
            else URL.revokeObjectURL(url);
         } catch {
            if (aktif) setHasil({ versi, url: null, gagal: true });
         }
      };
      void muat();
      return () => {
         aktif = false;
         if (url) URL.revokeObjectURL(url);
      };
   }, [idPendaftar, versi]);

   const terkini = hasil?.versi === versi ? hasil : null;
   return { url: terkini?.url ?? null, gagal: terkini?.gagal ?? false, memuat: Boolean(versi) && !terkini };
}
