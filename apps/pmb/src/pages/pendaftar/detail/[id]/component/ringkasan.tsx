import { FieldSeparator } from "@/components/ui/field";
import { BoneSuspense } from "boneyard-js/react";
import { lazy } from "react";
import type { PendaftarDetail } from "../../../utils";

const DataPendaftar = lazy(() => import("./data-pendaftar"));
const Berkas = lazy(() => import("./berkas"));
const Keluarga = lazy(() => import("./keluarga"));
const Pendidikan = lazy(() => import("./pendidikan"));
const PilihanProgramStudi = lazy(() => import("./pilihan-program-studi"));
const JadwalSeleksi = lazy(() => import("./jadwal-seleksi"));

const noop = () => {};

/** Seluruh isian pendaftar dalam satu halaman, hanya untuk dilihat; ubah data lewat tab masing-masing. */
export default function Ringkasan({ content }: { content?: PendaftarDetail }) {
   const tabProps = { content, openForms: false, detailID: "", onEdit: noop, onCloseForms: noop, onPendingChange: noop, readOnly: true };

   return (
      <div>
         <BoneSuspense name="pendaftar_detail_data_pendaftar">
            <DataPendaftar content={content} />
         </BoneSuspense>
         <FieldSeparator className="my-6" />
         <BoneSuspense name="pendaftar_detail_berkas">
            <Berkas content={content} />
         </BoneSuspense>
         <FieldSeparator className="my-6" />
         <BoneSuspense name="pendaftar_detail_keluarga">
            <Keluarga {...tabProps} />
         </BoneSuspense>
         <FieldSeparator className="my-6" />
         <BoneSuspense name="pendaftar_detail_pendidikan">
            <Pendidikan {...tabProps} />
         </BoneSuspense>
         <FieldSeparator className="my-6" />
         <BoneSuspense name="pendaftar_detail_pilihan_program_studi">
            <PilihanProgramStudi {...tabProps} />
         </BoneSuspense>
         <FieldSeparator className="my-6" />
         <BoneSuspense name="pendaftar_detail_jadwal_seleksi">
            <JadwalSeleksi content={content} />
         </BoneSuspense>
      </div>
   );
}
