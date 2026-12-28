import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Spinner } from "@/components/ui/spinner";
import { Pencil, Plus, Save, X } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "../../../utils";

/** Tombol pada header kartu detail, menyesuaikan tab yang aktif. */
type Props = {
   id: string;
   tabActive: string;
   tabLabel?: string;
   /** Id bagian pada halaman ubah; tanpa nilai berarti tab ini belum punya form, tombol "Ubah" disembunyikan. */
   formSection?: string;
   /** Form inline pada tab sedang terbuka; tombol berganti menjadi Batal & Simpan. */
   openForms: boolean;
   isPending: boolean;
   /** Id elemen `<form>` yang di-submit tombol Simpan. */
   formId: string;
   onAdd: () => void;
   onCancel: () => void;
};

export default function CardAction({
   id,
   tabActive,
   tabLabel,
   formSection,
   openForms,
   isPending,
   formId,
   onAdd,
   onCancel,
}: Readonly<Props>) {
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

   switch (tabActive) {
      case "jenis-program":
         return (
            <Button onClick={onAdd}>
               <Plus /> Tambah Jenis Program
            </Button>
         );
      case "tarif-formulir":
         return (
            <Button onClick={onAdd}>
               <Plus /> Tambah Tarif Formulir
            </Button>
         );
      case "program-studi":
         return (
            <Button onClick={onAdd}>
               <Plus /> Tambah Program Studi
            </Button>
         );
      case "seleksi-pendaftaran":
         return (
            <Button onClick={onAdd}>
               <Plus /> Tambah Tahapan Seleksi
            </Button>
         );
      case "jadwal-seleksi":
         return (
            <Button onClick={onAdd}>
               <Plus /> Tambah Jadwal Seleksi
            </Button>
         );
      case "komposisi-seleksi":
         return (
            <Button onClick={onAdd}>
               <Plus /> Tambah Komposisi Seleksi
            </Button>
         );
      case "syarat-pendaftaran":
         return (
            <Button onClick={onAdd}>
               <Plus /> Tambah Syarat Pendaftaran
            </Button>
         );
      case "kuesioner":
         return (
            <Button onClick={onAdd}>
               <Plus /> Tambah Kuesioner
            </Button>
         );
      default:
         if (!formSection) return null;

         return (
            <Button asChild>
               {/* Hash tab ikut dibawa agar halaman ubah langsung menggulir ke bagian yang sama. */}
               <Link to={`${endpoint}/forms/${id}#${formSection}`}>
                  <Pencil /> Ubah {tabLabel}
               </Link>
            </Button>
         );
   }
}
