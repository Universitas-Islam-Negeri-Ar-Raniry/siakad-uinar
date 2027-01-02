import { StatusBadge } from "@/components/status-badge";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { DetailItem, DetailList } from "@/lib/detail";
import type { Dosen, TabProps } from "../types";

const formatDosen = ({ nip, nama }: Dosen) => [nip, nama].filter(Boolean).join(" - ");

function DaftarDosen({ dosen }: { dosen: Dosen[] }) {
   return (
      <ul>
         {dosen.map((item) => (
            <li key={formatDosen(item)}>{formatDosen(item)}</li>
         ))}
      </ul>
   );
}

export function DataMataKuliah({ matakuliah }: TabProps) {
   const { koordinator, pengembang_rps, pengajar } = matakuliah;

   return (
      <div className="space-y-6">
         <div className="row gap-y-1">
            <DetailList col="6">
               <DetailItem label="Tahun Kurikulum" value={matakuliah.tahun_kurikulum} />
               <DetailItem label="Kode Mata Kuliah" value={matakuliah.kode} />
               <DetailItem label="Nama Mata Kuliah (IND)" value={matakuliah.nama} />
               <DetailItem label="Nama Mata Kuliah (EN)" value={matakuliah.nama_en} />
               <DetailItem label="Jenis Mata Kuliah" value={matakuliah.jenis} />
               <DetailItem label="SKS Tatap Muka" value={matakuliah.sks_tatap_muka} />
               <DetailItem label="SKS Praktikum" value={matakuliah.sks_praktek} />
               <DetailItem label="SKS Praktik Lapangan" value={matakuliah.sks_praktek_lapangan} />
               <DetailItem label="SKS Simulasi" value={matakuliah.sks_simulasi} />
               <DetailItem label="Total SKS" value={matakuliah.sks} />
            </DetailList>
            <DetailList col="6">
               <DetailItem label="Unit Pengampu" value={matakuliah.program_studi} />
               {/* Rumpun belum disimpan di SIAKAD, jadi selalu kosong. */}
               <DetailItem label="Rumpun Mata Kuliah" />
               <DetailItem label="Kelompok Mata Kuliah" value={matakuliah.kelompok} />
               <DetailItem label="Merupakan MKU" value={<StatusBadge status={matakuliah.merupakan_mku} />} />
               <DetailItem label="Ada SAP" value={<StatusBadge status={matakuliah.ada_sap} />} />
               <DetailItem label="Ada Silabus" value={<StatusBadge status={matakuliah.ada_silabus} />} />
               <DetailItem label="Ada Bahan Ajar" value={<StatusBadge status={matakuliah.ada_bahan_ajar} />} />
               <DetailItem label="Ada Diktat" value={<StatusBadge status={matakuliah.ada_diktat} />} />
            </DetailList>
         </div>
         <Separator />
         <FieldSet>
            <FieldLegend>Dosen Penanggung Jawab</FieldLegend>
            <div className="row">
               <DetailList>
                  <DetailItem label="Koordinator Mata Kuliah" value={koordinator && formatDosen(koordinator)} />
                  <DetailItem label="Pengembang RPS" value={pengembang_rps.length > 0 ? <DaftarDosen dosen={pengembang_rps} /> : null} />
                  <DetailItem label="Pengajar Mata Kuliah" value={pengajar.length > 0 ? <DaftarDosen dosen={pengajar} /> : null} />
               </DetailList>
            </div>
         </FieldSet>
      </div>
   );
}
