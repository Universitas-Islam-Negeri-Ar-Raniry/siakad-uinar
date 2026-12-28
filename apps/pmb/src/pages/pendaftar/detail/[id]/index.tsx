import CardDetail from "@/components/card-detail";
import { PageTransition } from "@/components/page-transition";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { ClipboardList, FileText, GraduationCap, ListChecks, School, UserRound, Users, Wallet } from "lucide-react";
import { lazy, useCallback, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { endpoint, type PendaftarDetail } from "../../utils";
import type { PilihanProgramStudiTabProps } from "./component/pilihan-program-studi";
import RingkasanPendaftar from "./component/ringkasan-pendaftar";
import { KELUARGA_FORM_ID } from "./component/use-keluarga";
import { PENDIDIKAN_FORM_ID } from "./component/use-pendidikan";
import { PILIHAN_PROGRAM_STUDI_FORM_ID } from "./component/use-pilihan-program-studi";

const CardAction = lazy(() => import("./component/card-action"));
const DataPendaftar = lazy(() => import("./component/data-pendaftar"));
const BelumTersedia = lazy(() => import("./component/belum-tersedia"));
const PilihanProgramStudi = lazy(() => import("./component/pilihan-program-studi"));
const Keluarga = lazy(() => import("./component/keluarga"));
const Pendidikan = lazy(() => import("./component/pendidikan"));
const Berkas = lazy(() => import("./component/berkas"));
const Ringkasan = lazy(() => import("./component/ringkasan"));
const JadwalSeleksi = lazy(() => import("./component/jadwal-seleksi"));
const FotoPendaftar = lazy(() => import("./component/foto"));
const TagihanFormulir = lazy(() => import("./component/tagihan-formulir"));
const NilaiKelulusan = lazy(() => import("./component/nilai-kelulusan"));

const DETAIL_TABS = [
   { value: "ringkasan", label: "Ringkasan", icon: ClipboardList },
   { value: "data-pendaftar", label: "Data Pendaftar", icon: UserRound },
   { value: "berkas", label: "Berkas Administrasi", icon: FileText },
   { value: "pilihan-program-studi", label: "Pilihan Program Studi", icon: School },
   { value: "keluarga", label: "Keluarga", icon: Users },
   { value: "pendidikan", label: "Pendidikan", icon: GraduationCap },
   { value: "riwayat-keuangan", label: "Riwayat Keuangan", icon: Wallet },
   { value: "seleksi-pendaftaran", label: "Seleksi Pendaftaran", icon: ListChecks },
] as const;

type DetailTab = (typeof DETAIL_TABS)[number];

/** Tab yang form tambah/ubahnya tampil di dalam tab, beserta id `<form>` yang di-submit tombol Simpan header. */
const INLINE_FORM_IDS: Partial<Record<DetailTab["value"], string>> = {
   "pilihan-program-studi": PILIHAN_PROGRAM_STUDI_FORM_ID,
   keluarga: KELUARGA_FORM_ID,
   pendidikan: PENDIDIKAN_FORM_ID,
};

/** Tab aktif dibaca dari hash URL (mis. `#keluarga`); hash tidak dikenal kembali ke tab pertama. */
const getTabFromHash = (hash: string): DetailTab => DETAIL_TABS.find((tab) => tab.value === hash.replace(/^#/, "")) ?? DETAIL_TABS[0];

/** Tab selain Data Pendaftar dan Ringkasan diberi ringkasan pendaftar di atas isinya agar konteks pendaftar tetap terlihat. */
function TabContent({ tab, content, ...formProps }: PilihanProgramStudiTabProps & { tab: DetailTab }) {
   if (tab.value === "ringkasan") return <TabBody tab={tab} content={content} {...formProps} />;

   if (tab.value === "data-pendaftar") {
      return (
         <BoneSuspense name="pendaftar_detail_data_pendaftar">
            <DataPendaftar content={content} />
         </BoneSuspense>
      );
   }

   return (
      <div className="space-y-4">
         <RingkasanPendaftar content={content} />
         <TabBody tab={tab} content={content} {...formProps} />
      </div>
   );
}

function TabBody({ tab, content, ...formProps }: PilihanProgramStudiTabProps & { tab: DetailTab }) {
   if (tab.value === "keluarga") {
      return (
         <BoneSuspense name="pendaftar_detail_keluarga">
            <Keluarga content={content} {...formProps} />
         </BoneSuspense>
      );
   }

   if (tab.value === "pendidikan") {
      return (
         <BoneSuspense name="pendaftar_detail_pendidikan">
            <Pendidikan content={content} {...formProps} />
         </BoneSuspense>
      );
   }

   if (tab.value === "ringkasan") {
      return (
         <BoneSuspense name="pendaftar_detail_ringkasan">
            <Ringkasan content={content} />
         </BoneSuspense>
      );
   }

   if (tab.value === "seleksi-pendaftaran") {
      return (
         <BoneSuspense name="pendaftar_detail_jadwal_seleksi">
            <div className="space-y-6">
               <JadwalSeleksi content={content} />
               <NilaiKelulusan content={content} />
            </div>
         </BoneSuspense>
      );
   }

   if (tab.value === "berkas") {
      if (!content) return null;
      return (
         <BoneSuspense name="pendaftar_detail_berkas">
            <div className="space-y-4">
               <FotoPendaftar content={content} />
               <Berkas content={content} />
            </div>
         </BoneSuspense>
      );
   }

   if (tab.value === "pilihan-program-studi") {
      return (
         <BoneSuspense name="pendaftar_detail_pilihan_program_studi">
            <PilihanProgramStudi content={content} {...formProps} />
         </BoneSuspense>
      );
   }

   if (tab.value === "riwayat-keuangan") {
      return (
         <BoneSuspense name="pendaftar_detail_tagihan_formulir">
            <TagihanFormulir content={content} />
         </BoneSuspense>
      );
   }

   return (
      <BoneSuspense name="pendaftar_detail_belum_tersedia">
         <BelumTersedia title={tab.label} icon={tab.icon} />
      </BoneSuspense>
   );
}

export default function Index() {
   const { id } = useParams();
   const location = useLocation();
   const navigate = useNavigate();

   const { content, isLoading } = useGetQueryDetail<PendaftarDetail>({
      endpoint,
      id,
   });

   const tabActive = getTabFromHash(location.hash);

   /* Form tab yang terdaftar di `INLINE_FORM_IDS` ditampilkan di dalam tab; `detailID` kosong berarti tambah data. */
   const [openForms, setOpenForms] = useState(false);
   const [detailID, setDetailID] = useState("");
   const [isPendingForms, setIsPendingForms] = useState(false);
   // Hash bisa berubah tanpa lewat Tabs (mis. tombol back browser); form hanya milik tab yang punya form inline.
   const formId = INLINE_FORM_IDS[tabActive.value] ?? "";
   const isFormsOpen = openForms && formId !== "";

   const handleOpenForms = useCallback((idDetail = "") => {
      setDetailID(idDetail);
      setOpenForms(true);
   }, []);

   const handleCloseForms = useCallback(() => {
      setOpenForms(false);
      setDetailID("");
   }, []);

   // `replace` agar pindah tab tidak menambah riwayat browser; form yang terbuka ditutup.
   const handleTabChange = (value: string) => {
      handleCloseForms();
      navigate({ hash: value }, { replace: true });
   };

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="pendaftar_detail">
            <CardDetail
               title="Pendaftar"
               endpoint={endpoint}
               fullRedirect={!isFormsOpen}
               onBackActionClick={handleCloseForms}
               cardAction={
                  <CardAction
                     id={id ?? ""}
                     content={content}
                     tabActive={tabActive.value}
                     openForms={isFormsOpen}
                     isPending={isPendingForms}
                     formId={formId}
                     onAdd={() => handleOpenForms()}
                     onCancel={handleCloseForms}
                  />
               }
            >
               <Tabs value={tabActive.value} onValueChange={handleTabChange} orientation="vertical" className="flex-col md:flex-row">
                  <TabsList className="w-full shrink-0 md:w-56">
                     {DETAIL_TABS.map((tab) => (
                        <TabsTrigger value={tab.value} key={tab.value}>
                           <tab.icon /> {tab.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  <div className="min-w-0 flex-1 p-2">
                     <TabContent
                        tab={tabActive}
                        content={content}
                        openForms={isFormsOpen}
                        detailID={detailID}
                        onEdit={handleOpenForms}
                        onCloseForms={handleCloseForms}
                        onPendingChange={setIsPendingForms}
                     />
                  </div>
               </Tabs>
            </CardDetail>
         </Skeleton>
      </PageTransition>
   );
}
