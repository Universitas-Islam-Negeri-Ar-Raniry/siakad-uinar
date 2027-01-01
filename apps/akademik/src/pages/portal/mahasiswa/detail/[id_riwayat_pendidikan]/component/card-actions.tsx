import { refetchByMatcher, switchCase } from "@/lib/utils";
import { endpoint, type TabMenuValue } from "../utils";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Plus, Save, Shuffle, X } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useIsOperator } from "@/lib/akses-operator";
import { PengisianKrsActions } from "./pengisian-kartu-rencana-studi/actions";

export default function CardAction({
   currentTab,
   openForms,
   setOpenForms,
   setIDEdit,
   handleSubmit,
   isPending,
   id_riwayat_pendidikan,
}: {
   currentTab: TabMenuValue;
   openForms: boolean;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
   setIDEdit: Dispatch<SetStateAction<string>>;
   handleSubmit: () => void;
   isPending: boolean;
   id_riwayat_pendidikan: string;
}) {
   const isOperator = useIsOperator();

   const { onSubmit, isPending: isPendingHitungUlang } = useSubmitData({
      formData: {
         jenis: "status-semester",
      },
      endpoint: `${endpoint}/hitung-ulang`,
      id: id_riwayat_pendidikan,
      redirect: false,
      onSuccessCallback: (res) => {
         if (res.success) {
            refetchByMatcher(`/portal/mahasiswa/${id_riwayat_pendidikan}`);
            refetchByMatcher(`/portal/mahasiswa/status-semester`);
         }
      },
   });

   const onClickBatal = () => {
      setOpenForms(false);
      setIDEdit("");
   };

   if (openForms) {
      return (
         <>
            <Button variant="destructive" onClick={onClickBatal} disabled={isPending}>
               <X /> Batal
            </Button>
            <Button onClick={handleSubmit} disabled={isPending}>
               {isPending ? <Spinner /> : <Save />} Simpan
            </Button>
         </>
      );
   }

   return switchCase<TabMenuValue, ReactNode>(
      currentTab,
      {
         "status-semester": !isOperator && (
            <>
               <Button className="bg-yellow-600 hover:bg-yellow-700" disabled={isPendingHitungUlang} onClick={() => onSubmit()}>
                  {isPendingHitungUlang ? <Spinner /> : <Shuffle />} Hitung Ulang
               </Button>
               <Button onClick={() => setOpenForms(true)}>
                  <Plus /> Tambah
               </Button>
            </>
         ),
         "sunting-krs": (
            <Button onClick={() => setOpenForms(true)}>
               <Plus /> Tambah
            </Button>
         ),
         "pengisian-kartu-rencana-studi": (
            <PengisianKrsActions id_riwayat_pendidikan={id_riwayat_pendidikan} onTambah={() => setOpenForms(true)} />
         ),
         "finalisasi-mk": (
            <Button onClick={() => setOpenForms(true)} className="bg-yellow-600 hover:bg-yellow-700">
               <Edit /> Ubah Data
            </Button>
         ),
      },
      null,
   );
}
