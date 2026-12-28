import { SelectControl } from "@/components/forms/select-control";
import { Spinner } from "@/components/ui/spinner";
import { usePutMutation } from "@/hooks/use-put-mutation";
import { useState } from "react";
import { toast } from "sonner";
import { endpoint, nilaiRekomendasi, nilaiTampil, opsiRekomendasi, pesanGalat, type BarisRekomendasi } from "../utils";
import { muatUlangRekomendasi } from "./muat-ulang";

type Props = { baris: BarisRekomendasi; disabled: boolean };

export default function PilihRekomendasi({ baris, disabled }: Readonly<Props>) {
   const mutation = usePutMutation<{ id_program_studi: string | null }>(`${endpoint}/${baris.id_pendaftar}`);

   // Nilai yang sedang disimpan; dipertahankan sampai data baru selesai dimuat agar pilihan tidak melompat ke nilai lama.
   const [menunggu, setMenunggu] = useState<string | null | undefined>(undefined);
   const sibuk = menunggu !== undefined;

   const ubah = (value: string) => {
      const id_program_studi = nilaiRekomendasi(value);
      setMenunggu(id_program_studi);
      mutation.mutate(
         { id_program_studi },
         {
            onSuccess: async (res: { message?: string }) => {
               toast.success(res.message ?? "Rekomendasi disimpan.");
               await muatUlangRekomendasi();
               setMenunggu(undefined);
            },
            onError: (e) => {
               setMenunggu(undefined);
               toast.error(pesanGalat(e));
            },
         },
      );
   };

   return (
      <div className="flex min-w-52 items-center gap-2">
         <SelectControl
            size="sm"
            value={nilaiTampil(baris, menunggu)}
            onChange={ubah}
            disabled={disabled || sibuk}
            aria-label={`Rekomendasi ${baris.nama}`}
            options={opsiRekomendasi(baris)}
         />
         {sibuk ? <Spinner aria-label="Menyimpan" /> : null}
      </div>
   );
}
