import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { lazy, useMemo, useState } from "react";
import { endpoint, type ContentOptions, type DetailResponse, type FilterParams } from "./utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filter"));
const SectionCard = lazy(() => import("./component/section-card"));
const Daftar = lazy(() => import("./component/daftar"));

export default function Index() {
   const [params, setParams] = useState<FilterParams>({
      id_periode: "",
      periode_masuk: "",
      id_program_studi: "",
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const periodeAktif = useMemo(() => {
      const periode = contentOptions?.periode?.find((e) => e.status === "AKTIF");
      return String(periode?.id_periode);
   }, [contentOptions?.periode]);

   const resolvedParams = useMemo(
      () => ({
         ...params,
         id_periode: params.id_periode || periodeAktif || "",
      }),
      [params, periodeAktif],
   );

   const { content } = useGetQueryDetail<DetailResponse>({
      endpoint,
      params: resolvedParams?.id_periode !== "undefined" ? resolvedParams : {},
   });

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_administrasi_status_semester">
         <CardDetail title="Status Semester" fullRedirect={false}>
            <BoneSuspense name="perkuliahan_administrasi_status_semester_filter">
               <Filter contentOptions={contentOptions} params={resolvedParams} setParams={setParams} />
            </BoneSuspense>
            <BoneSuspense name="perkuliahan_administrasi_status_semester_section_card">
               <SectionCard contentOptions={contentOptions} content={content} />
            </BoneSuspense>
            <BoneSuspense name="perkuliahan_administrasi_status_semester_daftar">
               <Daftar content={content} />
            </BoneSuspense>
         </CardDetail>
      </Skeleton>
   );
}
