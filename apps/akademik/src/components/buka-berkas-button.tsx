import { Button } from "@/components/ui/button";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { Spinner } from "@/components/ui/spinner";
import { BASE_URL, refreshTokenIfNeeded } from "@/hooks/apiClient";
import keycloak from "@/middleware/keycloak";
import { useState, type ComponentProps } from "react";

const PESAN_GAGAL = "Berkas tidak dapat dibuka.";

const ambilBerkas = async (url: string) => {
   await refreshTokenIfNeeded();
   const res = await fetch(`${BASE_URL}${url}`, {
      headers: keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {},
   });

   if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(json.message ?? `${PESAN_GAGAL} (${res.status})`);
   }

   return URL.createObjectURL(await res.blob());
};

/** Membuka berkas yang butuh login di tab baru. Tab dibuka sebelum data diambil supaya tidak diblokir browser. */
export function BukaBerkasButton({
   url,
   children,
   ...props
}: Omit<ComponentProps<typeof Button>, "onClick" | "disabled"> & { url: string }) {
   const [sibuk, setSibuk] = useState(false);

   const buka = async () => {
      const tab = window.open("", "_blank");
      setSibuk(true);
      try {
         const alamat = await ambilBerkas(url);
         if (tab) tab.location.href = alamat;
         else window.location.href = alamat;
         setTimeout(() => URL.revokeObjectURL(alamat), 60_000);
      } catch (error) {
         tab?.close();
         gooeyToast.error("Gagal membuka berkas", {
            preset: "snappy",
            description: error instanceof Error ? error.message : PESAN_GAGAL,
            timing: { displayDuration: 3000 },
         });
      }
      setSibuk(false);
   };

   return (
      <Button type="button" variant="link" {...props} onClick={buka} disabled={sibuk}>
         {sibuk && <Spinner />}
         {children}
      </Button>
   );
}
