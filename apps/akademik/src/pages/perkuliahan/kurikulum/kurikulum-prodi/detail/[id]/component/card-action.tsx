import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ChevronLeft, Edit, Save, X } from "lucide-react";

export default function CardAction({
   tabActive,
   openDetail,
   setOpenDetail,
   isEditData,
   setIsEditData,
   handleSubmit,
   isPending,
}: {
   tabActive: string;
   openDetail: boolean;
   isPending: boolean;
   setOpenDetail: (status: boolean) => void;
   isEditData: boolean;
   setIsEditData: (status: boolean) => void;
   handleSubmit: () => void;
}) {
   return (() => {
      switch (tabActive) {
         case "matakuliah-kurikulum":
            return (
               openDetail && (
                  <>
                     {isEditData ? (
                        <>
                           <Button variant="destructive" onClick={() => setIsEditData(false)}>
                              <X /> Batal
                           </Button>
                           <Button onClick={handleSubmit} disabled={isPending}>
                              {isPending ? <Spinner /> : <Save />} Simpan
                           </Button>
                        </>
                     ) : (
                        <>
                           <Button variant="outline" onClick={() => setOpenDetail(false)}>
                              <ChevronLeft /> Kembali Ke Daftar
                           </Button>
                           <Button className="bg-yellow-600 hover:bg-yellow-500" onClick={() => setIsEditData(true)}>
                              <Edit /> Ubah Data
                           </Button>
                        </>
                     )}
                  </>
               )
            );
         case "predikat-kelulusan":
            return isEditData ? (
               <>
                  <Button variant="destructive" onClick={() => setIsEditData(false)}>
                     <X /> Batal
                  </Button>
                  <Button onClick={handleSubmit} disabled={isPending}>
                     {isPending ? <Spinner /> : <Save />} Simpan
                  </Button>
               </>
            ) : (
               <Button className="bg-yellow-600 hover:bg-yellow-500" onClick={() => setIsEditData(true)}>
                  <Edit /> Ubah Data
               </Button>
            );
      }
   })();
}
