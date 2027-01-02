import { Alert, AlertDescription } from "@/components/ui/alert";
import { DetailItem, DetailList } from "@/lib/detail";
import { Info } from "lucide-react";
import type { TabProps } from "../types";

/** Ringkasan mata kuliah di bagian atas tab, beserta kotak pemberitahuan bila ada. */
export function Ringkasan({ matakuliah, pemberitahuan }: TabProps & { pemberitahuan?: string }) {
   return (
      <>
         <div className="row gap-y-1">
            <DetailList col="6">
               <DetailItem label="Kode Mata Kuliah" value={matakuliah.kode} />
               <DetailItem label="Mata Kuliah" value={matakuliah.nama} />
               <DetailItem label="Tahun Kurikulum" value={matakuliah.tahun_kurikulum} />
            </DetailList>
            <DetailList col="6">
               <DetailItem label="SKS" value={matakuliah.sks} />
               <DetailItem label="Jenis Mata Kuliah" value={matakuliah.jenis} />
               <DetailItem label="Unit Pengampu" value={matakuliah.program_studi} />
            </DetailList>
         </div>
         {pemberitahuan && (
            <Alert role="note">
               <Info aria-hidden="true" />
               <AlertDescription>{pemberitahuan}</AlertDescription>
            </Alert>
         )}
      </>
   );
}
