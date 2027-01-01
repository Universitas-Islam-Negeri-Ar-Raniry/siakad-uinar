import { Button } from "@/components/ui/button";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { Spinner } from "@/components/ui/spinner";
import { BASE_URL, refreshTokenIfNeeded } from "@/hooks/apiClient";
import keycloak from "@/middleware/keycloak";
import type { LucideIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";

type Props = Readonly<{
   url: string;
   label: string;
   icon: LucideIcon;
   judulGagal: string;
   pesanGagal: string;
   disabled?: boolean;
   size?: ComponentProps<typeof Button>["size"];
   "aria-label"?: string;
}>;

const ambilBerkas = async (url: string, pesanGagal: string) => {
   await refreshTokenIfNeeded();
   const res = await fetch(`${BASE_URL}${url}`, {
      headers: keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {},
   });

   if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(json.message ?? `${pesanGagal} (${res.status})`);
   }

   return URL.createObjectURL(await res.blob());
};

/** Membuka berkas yang butuh login di tab baru. Tab dibuka sebelum data diambil supaya tidak diblokir browser. */
export function BukaBerkasButton({ url, label, icon: Icon, judulGagal, pesanGagal, disabled, ...props }: Props) {
   const [sibuk, setSibuk] = useState(false);

   const buka = async () => {
      const tab = window.open("", "_blank");
      setSibuk(true);
      try {
         const alamat = await ambilBerkas(url, pesanGagal);
         if (tab) tab.location.href = alamat;
         else window.location.href = alamat;
         setTimeout(() => URL.revokeObjectURL(alamat), 60_000);
      } catch (error) {
         tab?.close();
         gooeyToast.error(judulGagal, {
            preset: "snappy",
            description: error instanceof Error ? error.message : pesanGagal,
            timing: { displayDuration: 3000 },
         });
      }
      setSibuk(false);
   };

   return (
      <Button variant="outline" onClick={buka} disabled={sibuk || disabled} {...props}>
         {sibuk ? <Spinner /> : <Icon aria-hidden="true" />}
         {label}
      </Button>
   );
}
