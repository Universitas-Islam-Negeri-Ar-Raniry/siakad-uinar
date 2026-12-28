import CardDetail from "@/components/card-detail";
import { PageTransition } from "@/components/page-transition";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Award, CalendarClock, ClipboardCheck, CalendarRange, ChartPie, ClipboardList, FileCheck, GraduationCap, ListOrdered, Receipt, School, UsersRound } from "lucide-react";
import { lazy, useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { endpoint, type PeriodePendaftaranRow } from "../../utils";
import type { ProgramStudiTabProps } from "./component/program-studi";
import type { TabProps } from "./component/shared";
import { JADWAL_SELEKSI_FORM_ID } from "./component/use-jadwal-seleksi-form";
import { JENIS_PROGRAM_FORM_ID } from "./component/use-jenis-program-form";
import { KOMPOSISI_SELEKSI_FORM_ID } from "./component/use-komposisi-seleksi-form";
import { KUESIONER_FORM_ID } from "./component/use-kuesioner-form";
import { PROGRAM_STUDI_FORM_ID } from "./component/use-program-studi-form";
import { SELEKSI_PENDAFTARAN_FORM_ID } from "./component/use-seleksi-pendaftaran-form";
import { SYARAT_PENDAFTARAN_FORM_ID } from "./component/use-syarat-pendaftaran-form";
import { TARIF_FORMULIR_FORM_ID } from "./component/use-tarif-formulir-form";

const CardAction = lazy(() => import("./component/card-action"));
const DataPeriode = lazy(() => import("./component/data-periode"));
const JenisProgram = lazy(() => import("./component/jenis-program"));
const TarifFormulir = lazy(() => import("./component/tarif-formulir"));
const ProgramStudi = lazy(() => import("./component/program-studi"));
const TahapanSeleksi = lazy(() => import("./component/tahapan-seleksi"));
const JadwalSeleksi = lazy(() => import("./component/jadwal-seleksi"));
const SyaratBerkas = lazy(() => import("./component/syarat-berkas"));
const KomposisiSeleksi = lazy(() => import("./component/komposisi-seleksi"));
const Kuesioner = lazy(() => import("./component/kuesioner"));
const Kelulusan = lazy(() => import("./component/kelulusan"));
const PesertaNasional = lazy(() => import("./component/peserta-nasional"));
const DaftarUlang = lazy(() => import("./component/daftar-ulang"));

/** `formSection`: id bagian pada halaman ubah yang dituju tombol "Ubah"; tanpa nilai berarti belum ada form. */
const DETAIL_TABS = [
   { value: "data-periode", label: "Data Periode", icon: CalendarRange, formSection: "data-periode" },
   { value: "jenis-program", label: "Jenis Program", icon: GraduationCap, formSection: "jenis-program" },
   { value: "tarif-formulir", label: "Tarif Formulir", icon: Receipt },
   { value: "program-studi", label: "Program Studi", icon: School },
   { value: "seleksi-pendaftaran", label: "Seleksi Pendaftaran", icon: ListOrdered },
   { value: "jadwal-seleksi", label: "Jadwal Seleksi", icon: CalendarClock },
   { value: "komposisi-seleksi", label: "Komposisi Seleksi", icon: ChartPie },
   { value: "syarat-pendaftaran", label: "Syarat Pendaftaran", icon: FileCheck },
   { value: "kuesioner", label: "Kuesioner", icon: ClipboardList },
   { value: "kelulusan", label: "Kelulusan", icon: Award },
   { value: "peserta-nasional", label: "Peserta Nasional", icon: UsersRound },
   { value: "daftar-ulang", label: "Daftar Ulang", icon: ClipboardCheck },
] as const satisfies ReadonlyArray<{ value: string; label: string; icon: unknown; formSection?: string }>;

type DetailTab = (typeof DETAIL_TABS)[number]["value"];

/** Tab yang tidak dipakai periode khusus klaim: peserta sudah lulus di seleksi nasional, tanpa seleksi atau tarif formulir di sini. */
const TAB_TANPA_SELEKSI: ReadonlyArray<DetailTab> = ["seleksi-pendaftaran", "jadwal-seleksi", "komposisi-seleksi", "kelulusan", "tarif-formulir"];

/** Tab yang form tambah/ubahnya tampil di dalam tab, beserta id `<form>` yang di-submit tombol Simpan header. */
const INLINE_FORM_IDS: Partial<Record<DetailTab, string>> = {
   "jenis-program": JENIS_PROGRAM_FORM_ID,
   "tarif-formulir": TARIF_FORMULIR_FORM_ID,
   "program-studi": PROGRAM_STUDI_FORM_ID,
   "seleksi-pendaftaran": SELEKSI_PENDAFTARAN_FORM_ID,
   "jadwal-seleksi": JADWAL_SELEKSI_FORM_ID,
   "komposisi-seleksi": KOMPOSISI_SELEKSI_FORM_ID,
   "syarat-pendaftaran": SYARAT_PENDAFTARAN_FORM_ID,
   kuesioner: KUESIONER_FORM_ID,
};

/** Tab aktif dibaca dari hash URL (mis. `#syarat-pendaftaran`); hash tidak dikenal atau tab tersembunyi kembali ke tab pertama. */
const getTabFromHash = (hash: string, tabs: ReadonlyArray<(typeof DETAIL_TABS)[number]>): DetailTab => {
   const value = hash.replace(/^#/, "");
   return tabs.find((tab) => tab.value === value)?.value ?? DETAIL_TABS[0].value;
};

/** Hanya konten tab aktif yang dimuat (lazy) dan dirender; skeleton per tab lewat BoneSuspense. */
function TabContent({ tab, content, ...formProps }: TabProps & Omit<ProgramStudiTabProps, "content"> & { tab: DetailTab }) {
   switch (tab) {
      case "jenis-program":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_jenis_program">
               <JenisProgram content={content} {...formProps} />
            </BoneSuspense>
         );
      case "seleksi-pendaftaran":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_tahapan_seleksi">
               <TahapanSeleksi content={content} {...formProps} />
            </BoneSuspense>
         );
      case "jadwal-seleksi":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_jadwal_seleksi">
               <JadwalSeleksi content={content} {...formProps} />
            </BoneSuspense>
         );
      case "syarat-pendaftaran":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_syarat_berkas">
               <SyaratBerkas content={content} {...formProps} />
            </BoneSuspense>
         );
      case "tarif-formulir":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_tarif_formulir">
               <TarifFormulir content={content} {...formProps} />
            </BoneSuspense>
         );
      case "program-studi":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_program_studi">
               <ProgramStudi content={content} {...formProps} />
            </BoneSuspense>
         );
      case "komposisi-seleksi":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_komposisi_seleksi">
               <KomposisiSeleksi content={content} {...formProps} />
            </BoneSuspense>
         );
      case "kuesioner":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_kuesioner">
               <Kuesioner content={content} {...formProps} />
            </BoneSuspense>
         );
      case "kelulusan":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_kelulusan">
               <Kelulusan content={content} />
            </BoneSuspense>
         );
      case "peserta-nasional":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_peserta_nasional">
               <PesertaNasional content={content} />
            </BoneSuspense>
         );
      case "daftar-ulang":
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_daftar_ulang">
               <DaftarUlang content={content} />
            </BoneSuspense>
         );
      case "data-periode":
      default:
         return (
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_data_periode">
               <DataPeriode content={content} />
            </BoneSuspense>
         );
   }
}

export default function Index() {
   const { id } = useParams();
   const location = useLocation();
   const navigate = useNavigate();

   const { content, isLoading } = useGetQueryDetail<PeriodePendaftaranRow>({
      endpoint,
      id,
   });

   // Tab "Tarif Formulir" tidak relevan untuk periode yang tidak berbayar; periode khusus klaim memakai tab Peserta Nasional dan tanpa tab seleksi.
   const khususKlaim = content?.khusus_klaim === iya_tidak.IYA;
   const visibleTabs = useMemo(
      () =>
         DETAIL_TABS.filter((item) => {
            if (item.value === "peserta-nasional") return khususKlaim;
            if (khususKlaim && TAB_TANPA_SELEKSI.includes(item.value)) return false;
            return !(item.value === "tarif-formulir" && content?.berbayar === iya_tidak.TIDAK);
         }),
      [content?.berbayar, khususKlaim],
   );
   const tabActive = getTabFromHash(location.hash, visibleTabs);
   const tab = visibleTabs.find((item) => item.value === tabActive);

   /* Form tab yang terdaftar di `INLINE_FORM_IDS` ditampilkan di dalam tab; `detailID` kosong berarti tambah data. */
   const [openForms, setOpenForms] = useState(false);
   const [detailID, setDetailID] = useState("");
   const [isPendingForms, setIsPendingForms] = useState(false);
   // Hash bisa berubah tanpa lewat Tabs (mis. tombol back browser); form hanya milik tab yang punya form inline.
   const formId = INLINE_FORM_IDS[tabActive] ?? "";
   const isFormsOpen = openForms && formId !== "";

   const handleOpenForms = useCallback((idDetail = "") => {
      setDetailID(idDetail);
      setOpenForms(true);
   }, []);

   const handleCloseForms = useCallback(() => {
      setOpenForms(false);
      setDetailID("");
   }, []);

   // `replace` agar pindah tab tidak menambah riwayat; form yang terbuka ditutup.
   const handleTabChange = (value: string) => {
      handleCloseForms();
      navigate({ hash: value }, { replace: true });
   };

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail">
            <CardDetail
               title="Periode Pendaftaran"
               endpoint={endpoint}
               fullRedirect={!isFormsOpen}
               cardAction={
                  <CardAction
                     id={id ?? ""}
                     tabActive={tabActive}
                     tabLabel={tab?.label}
                     formSection={tab && "formSection" in tab ? tab.formSection : undefined}
                     openForms={isFormsOpen}
                     isPending={isPendingForms}
                     formId={formId}
                     onAdd={() => handleOpenForms()}
                     onCancel={handleCloseForms}
                  />
               }
            >
               <Tabs value={tabActive} onValueChange={handleTabChange} orientation="vertical" className="flex-col md:flex-row">
                  <TabsList className="w-full shrink-0 md:w-56">
                     {visibleTabs.map((tab) => (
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
