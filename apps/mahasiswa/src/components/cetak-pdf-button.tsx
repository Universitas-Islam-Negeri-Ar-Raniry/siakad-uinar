import { BukaBerkasButton } from "@/components/buka-berkas-button";
import { buildQuery } from "@/hooks/buildQuery";
import { Printer } from "lucide-react";

type Props = Readonly<{
   dokumen: "khs" | "krs" | "transkrip";
   label: string;
   params?: Record<string, string>;
   disabled?: boolean;
}>;

export function CetakPdfButton({ dokumen, label, params, disabled }: Props) {
   return (
      <BukaBerkasButton
         url={`/cetak/${dokumen}${buildQuery(params ?? {})}`}
         label={label}
         icon={Printer}
         judulGagal="Gagal mencetak"
         pesanGagal="PDF gagal dibuat."
         disabled={disabled}
      />
   );
}
