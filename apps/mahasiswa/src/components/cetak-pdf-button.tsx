import { Button } from "@/components/ui/button";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { Spinner } from "@/components/ui/spinner";
import { BASE_URL, refreshTokenIfNeeded } from "@/hooks/apiClient";
import { buildQuery } from "@/hooks/buildQuery";
import keycloak from "@/middleware/keycloak";
import { Printer } from "lucide-react";
import { useState } from "react";

type Props = Readonly<{
   dokumen: "khs" | "krs" | "transkrip";
   label: string;
   params?: Record<string, string>;
   disabled?: boolean;
}>;

const ambilPdf = async ({ dokumen, params }: Props) => {
   await refreshTokenIfNeeded();
   const res = await fetch(`${BASE_URL}/cetak/${dokumen}${buildQuery(params ?? {})}`, {
      headers: keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {},
   });

   if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(json.message ?? `PDF gagal dibuat (${res.status}).`);
   }

   return URL.createObjectURL(await res.blob());
};

/** Membuka PDF di tab baru. Tab dibuka sebelum data diambil supaya tidak diblokir browser. */
export function CetakPdfButton(props: Props) {
   const [sibuk, setSibuk] = useState(false);

   const cetak = async () => {
      const tab = window.open("", "_blank");
      setSibuk(true);
      try {
         const url = await ambilPdf(props);
         if (tab) tab.location.href = url;
         else window.location.href = url;
         setTimeout(() => URL.revokeObjectURL(url), 60_000);
      } catch (error) {
         tab?.close();
         gooeyToast.error("Gagal mencetak", {
            preset: "snappy",
            description: error instanceof Error ? error.message : "PDF gagal dibuat.",
            timing: { displayDuration: 3000 },
         });
      }
      setSibuk(false);
   };

   return (
      <Button variant="outline" onClick={cetak} disabled={sibuk || props.disabled}>
         {sibuk ? <Spinner /> : <Printer aria-hidden="true" />}
         {props.label}
      </Button>
   );
}
