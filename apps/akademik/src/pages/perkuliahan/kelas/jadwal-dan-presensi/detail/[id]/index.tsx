import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload } from "../../utils";
import { lazy, useCallback, useState } from "react";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import CardAction from "./component/card-action";
import { resetServerErrors } from "@/hooks/reset-server-errors";

const Overview = lazy(() => import("./component/overview"));
const Info = lazy(() => import("./component/info"));
const PresensiDosen = lazy(() => import("./component/presensi-dosen"));
const PresensiMahasiswa = lazy(() => import("./component/presensi-mahasiswa"));
const FormPresensiMahasiswa = lazy(() =>
   import("./component/form/presensi-mahasiswa").then((module) => ({
      default: module.FormPresensiMahasiswa,
   })),
);

export default function Index() {
   const { id } = useParams();

   const [openFormPresensiMahasiswa, setOpenFormPresensiMahasiswa] = useState<boolean>(false);
   const [openFormPresesnsiDosen, setOpenFormPresesnsiDosen] = useState<boolean>(false);

   const { content, isLoading } = useGetQueryDetail<KelasKuliahJadwal>({
      id,
      endpoint,
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(openFormPresensiMahasiswa, value);
         onSubmit(payload);
      },
   });

   const getFormPresensiType = (): string | null => {
      if (openFormPresensiMahasiswa) return "presensi-mahasiswa";
      if (openFormPresesnsiDosen) return "presensi-dosen";

      return null;
   };

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: `${endpoint}/${getFormPresensiType()}`,
      redirect: false,
      refetchQuery: [[`${endpoint}/${id}`]],
      onSuccessCallback: (res) => {
         if (res.success) {
            setOpenFormPresensiMahasiswa(false);
            setOpenFormPresesnsiDosen(false);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoading} name="perkuliahan_kelas_jadwal_dan_presensi_detail">
         <CardDetail
            title="Jadwal & Presensi"
            endpoint={endpoint}
            cardAction={
               <CardAction
                  isPending={isPending}
                  handleSubmit={handleSubmit}
                  openFormPresensiMahasiswa={openFormPresensiMahasiswa}
                  setOpenFormPresensiMahasiswa={setOpenFormPresensiMahasiswa}
                  setOpenFormPresesnsiDosen={setOpenFormPresesnsiDosen}
               />
            }
            fullRedirect={!openFormPresensiMahasiswa}
         >
            <BoneSuspense name="perkuliahan_kelas_jadwal_dan_presensi_detail_overview">
               <Overview content={content} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="perkuliahan_kelas_jadwal_dan_presensi_detail_info">
               <Info content={content} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="perkuliahan_kelas_jadwal_dan_presensi_detail_presensi_dosen">
               <PresensiDosen content={content} />
            </BoneSuspense>
            {openFormPresensiMahasiswa ? (
               <BoneSuspense className="mt-4" name="perkuliahan_kelas_jadwal_dan_presensi_detail_presensi_mahasiswa">
                  <FormPresensiMahasiswa form={form} content={content} />
               </BoneSuspense>
            ) : (
               <BoneSuspense className="mt-4" name="perkuliahan_kelas_jadwal_dan_presensi_detail_presensi_mahasiswa">
                  <PresensiMahasiswa content={content} />
               </BoneSuspense>
            )}
         </CardDetail>
      </Skeleton>
   );
}
