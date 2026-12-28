import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Edit, Save, X } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export default function CardAction({
   isPending,
   handleSubmit,
   openFormPresensiMahasiswa,
   setOpenFormPresensiMahasiswa,
   setOpenFormPresesnsiDosen,
}: {
   isPending: boolean;
   handleSubmit: () => void;
   openFormPresensiMahasiswa: boolean;
   setOpenFormPresensiMahasiswa: Dispatch<SetStateAction<boolean>>;
   setOpenFormPresesnsiDosen: Dispatch<SetStateAction<boolean>>;
}) {
   const handleCancelSubmit = () => {
      setOpenFormPresensiMahasiswa(false);
      setOpenFormPresesnsiDosen(false);
   };

   return openFormPresensiMahasiswa ? (
      <>
         <Button disabled={isPending} onClick={handleCancelSubmit} variant="destructive">
            <X /> Batal
         </Button>
         <Button disabled={isPending} onClick={handleSubmit}>
            {isPending ? <Spinner /> : <Save />} Simpan
         </Button>
      </>
   ) : (
      <Button onClick={() => setOpenFormPresensiMahasiswa(true)}>
         <Edit /> Update Presensi Mahasiswa
      </Button>
   );
}
