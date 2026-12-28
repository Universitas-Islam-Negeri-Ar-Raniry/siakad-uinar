import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { FieldSeparator } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { KELUARGA_FORM_ID } from "@/pages/pendaftar/detail/[id]/component/use-keluarga";
import { PENDIDIKAN_FORM_ID } from "@/pages/pendaftar/detail/[id]/component/use-pendidikan";
import { endpoint as pendaftarEndpoint, type PendaftarDetail } from "@/pages/pendaftar/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Pencil, Save, X } from "lucide-react";
import { lazy, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const DataPendaftar = lazy(() => import("@/pages/pendaftar/detail/[id]/component/data-pendaftar"));
const Keluarga = lazy(() => import("@/pages/pendaftar/detail/[id]/component/keluarga"));
const Pendidikan = lazy(() => import("@/pages/pendaftar/detail/[id]/component/pendidikan"));

type Bagian = "keluarga" | "pendidikan";

const FORM_ID: Record<Bagian, string> = { keluarga: KELUARGA_FORM_ID, pendidikan: PENDIDIKAN_FORM_ID };

/** Biodata, keluarga, dan pendidikan pendaftar. Data pendaftar diubah di form pendaftar; keluarga & pendidikan di dalam tab. */
export function TabBiodata({ id }: Readonly<{ id: string }>) {
   // Data dari endpoint Detail Pendaftar; dimuat saat tab dibuka.
   const { content, isLoading } = useGetQueryDetail<PendaftarDetail>({ endpoint: pendaftarEndpoint, id });
   const location = useLocation();
   const [form, setForm] = useState<{ bagian: Bagian; detailID: string } | null>(null);
   const [pending, setPending] = useState(false);

   const tutup = () => setForm(null);
   const propsBagian = (bagian: Bagian) => ({
      content,
      openForms: form?.bagian === bagian,
      detailID: form?.bagian === bagian ? form.detailID : "",
      onEdit: (detailID: string) => setForm({ bagian, detailID }),
      onCloseForms: tutup,
      onPendingChange: setPending,
   });

   if (form) {
      const Komponen = form.bagian === "keluarga" ? Keluarga : Pendidikan;
      return (
         <div className="space-y-4">
            <BoneSuspense name={`pendaftar_detail_${form.bagian}`}>
               <Komponen {...propsBagian(form.bagian)} />
            </BoneSuspense>
            <ButtonGroup className="justify-end">
               <Button type="button" variant="outline" onClick={tutup} disabled={pending}>
                  <X /> Batal
               </Button>
               <Button type="submit" form={FORM_ID[form.bagian]} disabled={pending}>
                  {pending ? <Spinner /> : <Save />} Simpan
               </Button>
            </ButtonGroup>
         </div>
      );
   }

   const kembali = `${location.pathname}#biodata`;

   return (
      <Skeleton loading={isLoading} name="pendaftar_detail_data_pendaftar">
         <div className="mb-4 flex justify-end">
            <Button variant="outline" size="sm" asChild>
               <Link to={`${pendaftarEndpoint}/forms/${id}?kembali=${encodeURIComponent(kembali)}`}>
                  <Pencil /> Ubah data pendaftar
               </Link>
            </Button>
         </div>
         <BoneSuspense name="pendaftar_detail_data_pendaftar">
            <DataPendaftar content={content} />
         </BoneSuspense>
         <FieldSeparator className="my-6" />
         <BoneSuspense name="pendaftar_detail_keluarga">
            <Keluarga {...propsBagian("keluarga")} />
         </BoneSuspense>
         <FieldSeparator className="my-6" />
         <BoneSuspense name="pendaftar_detail_pendidikan">
            <Pendidikan {...propsBagian("pendidikan")} />
         </BoneSuspense>
      </Skeleton>
   );
}
