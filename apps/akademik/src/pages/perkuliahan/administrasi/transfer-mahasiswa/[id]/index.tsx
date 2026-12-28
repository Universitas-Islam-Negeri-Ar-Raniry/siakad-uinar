import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { appFormValues, endpoint, type ContentDetail } from "../utils";
import { lazy, useState } from "react";
import { useAppForm } from "@/hooks/form";
import { CardAction } from "./component/card-action";
import { useSubmitData } from "@/hooks/use-submit-data";
import { transformMatakuliahKonversi } from "@/lib/types/matakuliah_konversi";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";

const Overview = lazy(() => import("./component/overview"));
const Forms = lazy(() =>
   import("./component/forms").then((module) => ({
      default: module.Forms,
   })),
);
const DaftarMatkul = lazy(() => import("./component/daftar-matkul"));

export default function Index() {
   const { id: id_riwayat_pendidikan } = useParams();

   const [openForms, setOpenForms] = useState<boolean>(false);

   const { content, isLoading } = useGetQueryDetail<ContentDetail>({
      id: id_riwayat_pendidikan,
      endpoint,
   });

   const form = useAppForm({
      defaultValues: appFormValues,
      onSubmit: ({ value }) => {
         const payload = {
            id_tahun_kurikulum: content.id_tahun_kurikulum,
            id_program_studi: content.id_prodi,
            matakuliah_konversi: value?.matakuliah_konversi?.map((item) => transformMatakuliahKonversi({ ...item })) ?? [],
         };
         return onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: `${endpoint}/submit-matakuliah-konversi`,
      redirect: false,
      refetchQuery: [[`${endpoint}/${id_riwayat_pendidikan}`]],
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            setOpenForms(false);
         }
      },
   });

   return (
      <Skeleton loading={isLoading} name="perkuliahan_administrasi_transfer_mahasiswa_detail">
         {isNotEmpty(content) && (
            <CardDetail
               title="Transfer Mahasiswa"
               endpoint={endpoint}
               cardAction={<CardAction form={form} isPending={isPending} openForms={openForms} setOpenForms={setOpenForms} />}
               fullRedirect={!openForms}
            >
               <BoneSuspense name="perkuliahan_administrasi_transfer_mahasiswa_detail_overview">
                  <Overview content={content} />
               </BoneSuspense>
               {openForms ? (
                  <BoneSuspense className="mt-4" name="data_table">
                     <Forms form={form} id_riwayat_pendidikan={String(id_riwayat_pendidikan)} />
                  </BoneSuspense>
               ) : (
                  <BoneSuspense className="mt-4" name="data_table">
                     <DaftarMatkul matkulKonversi={content.matakuliah_konversi} />
                  </BoneSuspense>
               )}
            </CardDetail>
         )}
      </Skeleton>
   );
}
