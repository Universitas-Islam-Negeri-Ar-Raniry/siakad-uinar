import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Spinner } from "@/components/ui/spinner";
import { Pencil, Plus, Save, X } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint, type PendaftarDetail } from "../../../utils";
import { batasPilihan, usePilihanProgramStudi } from "./use-pilihan-program-studi";

/** Tombol pada header kartu detail, menyesuaikan tab yang aktif. */
type Props = {
   id: string;
   content?: PendaftarDetail;
   tabActive: string;
   /** Form inline pada tab sedang terbuka; tombol berganti menjadi Batal & Simpan. */
   openForms: boolean;
   isPending: boolean;
   /** Id elemen `<form>` yang di-submit tombol Simpan. */
   formId: string;
   onAdd: () => void;
   onCancel: () => void;
};

export default function CardAction({ id, content, tabActive, openForms, isPending, formId, onAdd, onCancel }: Readonly<Props>) {
   const isTabPilihan = tabActive === "pilihan-program-studi";
   // Query sama dengan tabel tab, jadi diambil dari cache; tidak berjalan di tab lain.
   const { total, isLoading } = usePilihanProgramStudi(isTabPilihan ? id : "");
   const { maksimal } = batasPilihan(content?.jenis_program_periode_pendaftaran);
   const penuh = total >= maksimal;

   if (openForms) {
      return (
         <ButtonGroup>
            <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
               <X /> Batal
            </Button>
            <Button type="submit" form={formId} disabled={isPending}>
               {isPending ? <Spinner /> : <Save />} Simpan
            </Button>
         </ButtonGroup>
      );
   }

   // Keluarga (per ayah/ibu/wali) dan pendidikan punya tombol isi/ubah sendiri di dalam tab.
   if (tabActive === "keluarga" || tabActive === "pendidikan") return null;

   if (isTabPilihan) {
      return (
         <Button onClick={onAdd} disabled={isLoading || !content || penuh} title={penuh ? `Maksimal ${maksimal} pilihan` : undefined}>
            <Plus /> Tambah Pilihan Program Studi
         </Button>
      );
   }

   return (
      <Button asChild>
         <Link to={`${endpoint}/forms/${id}`}>
            <Pencil /> Ubah
         </Link>
      </Button>
   );
}
