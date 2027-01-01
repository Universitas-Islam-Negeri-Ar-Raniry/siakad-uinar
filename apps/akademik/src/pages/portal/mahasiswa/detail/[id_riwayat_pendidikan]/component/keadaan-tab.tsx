import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

type KeadaanTabProps = {
   judul: string;
   keterangan: string;
   onCobaLagi?: () => void;
};

export function KeadaanTab({ judul, keterangan, onCobaLagi }: KeadaanTabProps) {
   return (
      <Empty className="mt-4 border border-dashed">
         <EmptyHeader>
            <EmptyTitle>{judul}</EmptyTitle>
            <EmptyDescription>{keterangan}</EmptyDescription>
         </EmptyHeader>
         {onCobaLagi && (
            <Button variant="outline" onClick={onCobaLagi}>
               <RotateCcw /> Coba Lagi
            </Button>
         )}
      </Empty>
   );
}

export function GagalMemuatTab({ onCobaLagi }: { onCobaLagi: () => void }) {
   return <KeadaanTab judul="Data gagal dimuat" keterangan="Periksa koneksi Anda, lalu coba lagi." onCobaLagi={onCobaLagi} />;
}
