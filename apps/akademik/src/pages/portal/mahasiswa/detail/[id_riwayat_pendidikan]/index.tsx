import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, tabKhususAdmin, tabMenus, transformPayload, type DetailProps, type TabMenuValue } from "./utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lazy, useCallback, useEffect, useState, type ReactNode } from "react";
import { isNotEmpty, switchCase } from "@/lib/utils";
import { useIsOperator } from "@/lib/akses-operator";
import CardAction from "./component/card-actions";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { segarkanKrs } from "./component/pengisian-kartu-rencana-studi/krs-tersimpan";

const Overview = lazy(() => import("./component/overview"));
const Biodata = lazy(() => import("./component/biodata"));
const StatusSemester = lazy(() => import("./component/status-semester"));
const StatusSemesterForms = lazy(() =>
   import("./component/status-semester/forms").then((module) => ({
      default: module.StatusSemesterForms,
   })),
);
const StatusSemesterFormsEdit = lazy(() =>
   import("./component/status-semester/forms-edit").then((module) => ({
      default: module.StatusSemesterFormsEdit,
   })),
);
const KemajuanBelajar = lazy(() => import("./component/kemajuan-belajar"));
const PengisianKartuRencanaStudi = lazy(() => import("./component/pengisian-kartu-rencana-studi"));
const FormDaftarKelas = lazy(() =>
   import("./component/pengisian-kartu-rencana-studi/forms").then((module) => ({
      default: module.FormDaftarKelas,
   })),
);
const KartuRencanaStudi = lazy(() => import("./component/kartu-rencana-studi"));
const KartuHasilStudi = lazy(() => import("./component/kartu-hasil-studi"));
const Transkrip = lazy(() => import("./component/transkrip"));
const TranskripOBE = lazy(() => import("./component/transkrip-obe"));
const FinalisasiMK = lazy(() => import("./component/finalisasi-mk"));
const FormsFinalisasiMK = lazy(() =>
   import("./component/finalisasi-mk/form").then((module) => ({
      default: module.FormsFinalisasiMK,
   })),
);
const NilaiKuliah = lazy(() => import("./component/nilai-kuliah"));
const NilaiKonversi = lazy(() => import("./component/nilai-konversi"));
const KurikulumMahasiswa = lazy(() => import("./component/kurikulum-mahasiswa"));
const MkMengulang = lazy(() => import("./component/mk-mengulang"));
const BerhentiStudi = lazy(() => import("./component/berhenti-studi"));
const Wisuda = lazy(() => import("./component/wisuda"));
const SuntingKRS = lazy(() => import("./component/sunting-krs"));
const FormsSuntigKRS = lazy(() =>
   import("./component/sunting-krs/forms").then((module) => ({
      default: module.FormsSuntigKRS,
   })),
);

export default function Index() {
   const { id_riwayat_pendidikan } = useParams();
   const isOperator = useIsOperator();
   const daftarTab = isOperator ? tabMenus.filter((item) => !tabKhususAdmin.includes(item.value)) : tabMenus;

   const [currentTab, setCurrentTab] = useState<TabMenuValue>("biodata");
   const [IDEdit, setIDEdit] = useState<string>("");
   const [openForms, setOpenForms] = useState<boolean>(false);

   const { content, isLoading } = useGetQueryDetail<DetailProps>({
      id: id_riwayat_pendidikan,
      endpoint,
   });

   const handleChangeTabs = (key: TabMenuValue) => {
      setCurrentTab(key);
      setOpenForms(false);
      setIDEdit("");
   };

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(currentTab, value);
         onSubmit(payload);
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoading || !content) return;

      form.reset(
         {
            ...defaultValues,
            id_riwayat_pendidikan: String(content?.riwayat_pendidikan?.id),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [content, form, isLoading]);

   const { onSubmit, isPending } = useSubmitData({
      id: IDEdit,
      form,
      endpoint: `${endpoint}/${currentTab}`,
      redirect: false,
      onSuccessCallback: (res) => {
         if (res.success) {
            setOpenForms(false);
            setIDEdit("");

            if (currentTab === "pengisian-kartu-rencana-studi" || currentTab === "sunting-krs") {
               segarkanKrs();
            }
         }
      },
   });

   return (
      <Skeleton loading={isLoading} name="portal_mahasiswa_detail">
         {isNotEmpty(content) && (
            <CardDetail
               title="Mahasiswa"
               endpoint={endpoint}
               cardAction={
                  <CardAction
                     currentTab={currentTab}
                     openForms={openForms}
                     setOpenForms={setOpenForms}
                     setIDEdit={setIDEdit}
                     handleSubmit={handleSubmit}
                     isPending={isPending}
                     id_riwayat_pendidikan={String(content?.riwayat_pendidikan?.id)}
                  />
               }
               fullRedirect={!openForms}
            >
               <Tabs
                  className="max-lg:flex-col"
                  defaultValue={currentTab}
                  orientation="vertical"
                  onValueChange={(key) => handleChangeTabs(key as TabMenuValue)}
               >
                  {/* Di layar kecil menu menjadi baris yang bisa digeser di atas isi. */}
                  <TabsList className="max-lg:w-full max-lg:flex-row max-lg:justify-start max-lg:overflow-x-auto">
                     {daftarTab.map((item) => (
                        <TabsTrigger
                           key={item.value}
                           value={item.value}
                           className="max-lg:w-auto max-lg:flex-none"
                           onClick={(event) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "center" })}
                        >
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  <TabsContent className="min-w-0 p-2 max-lg:px-0" value={currentTab}>
                     {switchCase<TabMenuValue, ReactNode>(
                        currentTab,
                        {
                           biodata: (
                              <BoneSuspense name="portal_mahasiswa_detail_biodata">
                                 <Biodata content={content} />
                              </BoneSuspense>
                           ),
                           "status-semester": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 {openForms ? (
                                    IDEdit ? (
                                       <BoneSuspense className="mt-4" name="portal_mahasiswa_detail_status_semester_forms">
                                          <StatusSemesterFormsEdit form={form} IDEdit={IDEdit} />
                                       </BoneSuspense>
                                    ) : (
                                       <BoneSuspense className="mt-4" name="portal_mahasiswa_detail_status_semester_forms">
                                          <StatusSemesterForms form={form} />
                                       </BoneSuspense>
                                    )
                                 ) : (
                                    <BoneSuspense name="data_table" className="mt-4">
                                       <StatusSemester content={content} setIDEdit={setIDEdit} setOpenForms={setOpenForms} />
                                    </BoneSuspense>
                                 )}
                              </>
                           ),
                           "kemajuan-belajar": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="portal_mahasiswa_detail_kemajuan_belajar">
                                    <KemajuanBelajar content={content} />
                                 </BoneSuspense>
                              </>
                           ),
                           "pengisian-kartu-rencana-studi": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 {openForms ? (
                                    <BoneSuspense className="mt-4" name="data_table">
                                       <FormDaftarKelas form={form} content={content} />
                                    </BoneSuspense>
                                 ) : (
                                    <BoneSuspense className="mt-4" name="data_table">
                                       <PengisianKartuRencanaStudi content={content} />
                                    </BoneSuspense>
                                 )}
                              </>
                           ),
                           "kartu-rencana-studi": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="data_table">
                                    <KartuRencanaStudi content={content} />
                                 </BoneSuspense>
                              </>
                           ),
                           "kartu-hasil-studi": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="data_table">
                                    <KartuHasilStudi content={content} />
                                 </BoneSuspense>
                              </>
                           ),
                           transkrip: (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="data_table">
                                    <Transkrip content={content} />
                                 </BoneSuspense>
                              </>
                           ),
                           "transkrip-obe": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="portal_mahasiswa_detail_transkrip_obe">
                                    <TranskripOBE content={content} />
                                 </BoneSuspense>
                              </>
                           ),
                           "finalisasi-mk": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 {openForms ? (
                                    <BoneSuspense className="mt-4" name="data_table">
                                       <FormsFinalisasiMK form={form} content={content} />
                                    </BoneSuspense>
                                 ) : (
                                    <BoneSuspense className="mt-4" name="data_table">
                                       <FinalisasiMK content={content} />
                                    </BoneSuspense>
                                 )}
                              </>
                           ),
                           "nilai-kuliah": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="data_table">
                                    <NilaiKuliah content={content} />
                                 </BoneSuspense>
                              </>
                           ),
                           "nilai-konversi": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="data_table">
                                    <NilaiKonversi id_riwayat_pendidikan={String(content?.riwayat_pendidikan?.id)} />
                                 </BoneSuspense>
                              </>
                           ),
                           "kurikulum-mahasiswa": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="data_table">
                                    <KurikulumMahasiswa content={content} />
                                 </BoneSuspense>
                              </>
                           ),
                           "mk-mengulang": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="data_table">
                                    <MkMengulang id_riwayat_pendidikan={String(content?.riwayat_pendidikan?.id)} />
                                 </BoneSuspense>
                              </>
                           ),
                           "berhenti-studi": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="portal_mahasiswa_detail_overview">
                                    <BerhentiStudi id_riwayat_pendidikan={String(content?.riwayat_pendidikan?.id)} />
                                 </BoneSuspense>
                              </>
                           ),
                           wisuda: (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 <BoneSuspense className="mt-4" name="portal_mahasiswa_detail_overview">
                                    <Wisuda id_riwayat_pendidikan={String(content?.riwayat_pendidikan?.id)} />
                                 </BoneSuspense>
                              </>
                           ),
                           "sunting-krs": (
                              <>
                                 <BoneSuspense name="portal_mahasiswa_detail_overview">
                                    <Overview content={content} />
                                 </BoneSuspense>
                                 {openForms ? (
                                    <BoneSuspense className="mt-4" name="data_table">
                                       <FormsSuntigKRS form={form} id_riwayat_pendidikan={String(content?.riwayat_pendidikan?.id)} />
                                    </BoneSuspense>
                                 ) : (
                                    <BoneSuspense className="mt-4" name="data_table">
                                       <SuntingKRS id_riwayat_pendidikan={String(content?.riwayat_pendidikan?.id)} />
                                    </BoneSuspense>
                                 )}
                              </>
                           ),
                        },
                        null,
                     )}
                  </TabsContent>
               </Tabs>
            </CardDetail>
         )}
      </Skeleton>
   );
}
