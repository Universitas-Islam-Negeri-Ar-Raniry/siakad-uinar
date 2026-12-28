import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { DetailItem, DetailList } from "@/lib/detail";
import type { Matakuliah } from "@/lib/types/matakuliah";
import { enumToLabel, joinNullable } from "@/lib/utils";

export default function Index({ content }: { content: Matakuliah }) {
   return (
      <>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <DetailList col="6">
                     <DetailItem label="Tahun Kurikulum" value={content.tahun_kurikulum.tahun} />
                     <DetailItem label="Kode Mata Kuliah" value={content.kode} />
                     <DetailItem label="Nama Mata Kuliah" value={content.nama} />
                     <DetailItem label="Nama Mata Kuliah (EN)" value={content.nama_en} />
                     <DetailItem
                        label="Jenis Mata Kuliah"
                        value={joinNullable(
                           content.mapping_jenis_matakuliah?.nama,
                           content.mapping_jenis_matakuliah?.jenis_matakuliah.nama,
                        )}
                     />
                     <DetailItem label="SKS Tatap Muka" value={content.sks_tatap_muka} />
                     <DetailItem label="SKS Praktikum" value={content.sks_praktek} />
                     <DetailItem label="SKS Praktik Lapangan" value={content.sks_praktek_lapangan} />
                     <DetailItem label="SKS Simulasi" value={content.sks_simulasi} />
                     <DetailItem label="Total SKS" value={content.sks} />
                  </DetailList>
                  <DetailList col="6">
                     <DetailItem
                        label="Unit Pengampu"
                        value={joinNullable(content.program_studi.tingkat_pend.jenjang, content.program_studi.nama)}
                     />
                     <DetailItem label="Kelompok Mata Kuliah" value={content.kelompok_matakuliah?.nama} />
                     <DetailItem label="Merupakan MKU" value={enumToLabel(content.merupakan_mku)} />
                     <DetailItem label="Ada SAP" value={enumToLabel(content.ada_sap)} />
                     <DetailItem label="Ada Silabus" value={enumToLabel(content.ada_silabus)} />
                     <DetailItem label="Ada Bahan Ajar" value={enumToLabel(content.ada_bahan_ajar)} />
                     <DetailItem label="Ada Diktat" value={enumToLabel(content.ada_diktat)} />
                  </DetailList>
               </div>
            </FieldGroup>
         </FieldSet>
         <Separator className="mt-4" />
         <FieldSet className="mt-4">
            <FieldLegend>Dosen Penanggung Jawab</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <DetailList col="12">
                     <DetailItem
                        label="Koordinator Mata Kuliah"
                        value={joinNullable(content.koordinator_matakuliah?.koordinator, content.koordinator_matakuliah?.nama_koordinator)}
                     />
                     <DetailItem
                        label="Pengembang RPS"
                        value={
                           <ul>
                              {content.pengembang_rps?.map((item) => (
                                 <li key={item.pengembang}>{joinNullable(item.pengembang, item.nama_pengembang)}</li>
                              ))}
                           </ul>
                        }
                     />
                  </DetailList>
               </div>
            </FieldGroup>
         </FieldSet>
      </>
   );
}
