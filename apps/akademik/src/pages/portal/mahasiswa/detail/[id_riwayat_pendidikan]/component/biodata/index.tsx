import { FieldGroup, FieldSet } from "@/components/ui/field";
import { tabMenusBiodata, type DetailProps, type TabMenuBiodataValue } from "../../utils";
import { DetailItem, DetailList } from "@/lib/detail";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lazy, useState } from "react";
import { BoneSuspense } from "boneyard-js/react";

const InformasiUmum = lazy(() => import("./informasi-umum"));
const OrangTua = lazy(() => import("./orang-tua"));
const Wali = lazy(() => import("./wali"));

export default function Index({ content }: { content: DetailProps }) {
   const [currentTab, setCurrentTab] = useState<TabMenuBiodataValue>("informasi-umum");

   const jenisKeluar = content.riwayat_pendidikan?.jenis_keluar;
   const statusMahasiswa = content.riwayat_pendidikan?.status_semester?.status_mahasiswa?.nama;

   return (
      <>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <DetailList col="6">
                     <DetailItem label="NIM" value={content?.riwayat_pendidikan?.nim} />
                     <DetailItem label="NISN" value={content?.mahasiswa?.nisn} />
                     <DetailItem label="Nama Mahasiswa" value={content?.mahasiswa?.nama_mahasiswa} />
                     <DetailItem
                        label="Program Studi"
                        value={joinNullable(
                           content?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
                           content?.riwayat_pendidikan?.program_studi?.nama,
                        )}
                     />
                     <DetailItem label="Periode Masuk" value={content?.riwayat_pendidikan?.periode?.nama} />
                     <DetailItem label="Tahun Kurikulum" value={content?.riwayat_pendidikan?.tahun_kurikulum?.tahun} />
                     <DetailItem label="Sistem Kuliah" value={content?.riwayat_pendidikan?.sistem_kuliah?.nama} />
                  </DetailList>
                  <DetailList col="6">
                     <DetailItem label="Jalur Pendaftaran" value={content?.riwayat_pendidikan?.jalur_pendaftaran?.nama} />
                     <DetailItem label="Jalur Masuk" value={content?.riwayat_pendidikan?.jalur_pendaftaran?.jalur_masuk?.nama} />
                     <DetailItem
                        label="Jenis Pendaftaran"
                        value={content?.riwayat_pendidikan?.jalur_pendaftaran?.jenis_pendaftaran?.nama}
                     />
                     <DetailItem label="Tanggal Daftar" value={formatTanggalID(content?.riwayat_pendidikan?.tanggal_daftar)} />
                     <DetailItem label="Status Mahasiswa" value={jenisKeluar ? jenisKeluar?.nama : statusMahasiswa} />
                  </DetailList>
               </div>
            </FieldGroup>
         </FieldSet>
         <Tabs
            defaultValue={currentTab}
            className="mt-4"
            onValueChange={(key) => setCurrentTab(key as TabMenuBiodataValue)}
            orientation="horizontal"
         >
            <TabsList className="max-w-full justify-start overflow-x-auto">
               {tabMenusBiodata?.map((item) => (
                  <TabsTrigger value={item.value} key={item.value}>
                     <item.icon /> {item.label}
                  </TabsTrigger>
               )) ?? []}
            </TabsList>
            <TabsContent value="informasi-umum" className="p-2">
               <BoneSuspense name="portal_mahasiswa_detail_component_biodata_informasi_umum">
                  <InformasiUmum {...content} />
               </BoneSuspense>
            </TabsContent>
            <TabsContent value="orang-tua" className="p-2">
               <BoneSuspense name="portal_mahasiswa_detail_component_biodata_orang_tua">
                  <OrangTua {...content} />
               </BoneSuspense>
            </TabsContent>
            <TabsContent value="wali" className="p-2">
               <BoneSuspense name="portal_mahasiswa_detail_component_biodata_wali">
                  <Wali {...content} />
               </BoneSuspense>
            </TabsContent>
         </Tabs>
      </>
   );
}
