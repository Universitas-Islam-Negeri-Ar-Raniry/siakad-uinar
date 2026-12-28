import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { buildQuery } from "@/hooks/buildQuery";
import keycloak from "@/middleware/keycloak";
import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Props = Readonly<{
   endpoint: string;
   params: Record<string, string>;
   namaBerkas: string;
   label?: string;
   variant?: "default" | "outline";
   disabled?: boolean;
   onSelesai?: () => void;
}>;

const unduh = async ({ endpoint, params, namaBerkas }: Props) => {
   // Tanpa refresh token (mode bypass auth, Keycloak tidak di-init) updateToken melempar error.
   if (keycloak.refreshToken) await keycloak.updateToken(30);
   const res = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${endpoint}/ekspor${buildQuery(params)}`, {
      headers: keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {},
   });
   if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(json.message ?? `Ekspor gagal (${res.status}).`);
   }
   const url = URL.createObjectURL(await res.blob());
   const a = document.createElement("a");
   a.href = url;
   a.download = namaBerkas;
   a.click();
   setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

/** Unduh xlsx dari `${endpoint}/ekspor` sesuai filter yang sedang dipakai. */
export default function EksporXlsxButton(props: Props) {
   const [sibuk, setSibuk] = useState(false);

   const ekspor = async () => {
      setSibuk(true);
      try {
         await unduh(props);
         props.onSelesai?.();
      } catch (err) {
         toast.error(err instanceof Error ? err.message : "Ekspor gagal.");
      } finally {
         setSibuk(false);
      }
   };

   return (
      <Button variant={props.variant ?? "outline"} onClick={ekspor} disabled={sibuk || props.disabled}>
         {sibuk ? <Spinner /> : <Download aria-hidden="true" />}
         {props.label ?? "Ekspor xlsx"}
      </Button>
   );
}
