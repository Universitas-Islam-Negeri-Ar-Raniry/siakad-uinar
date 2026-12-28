import { Field, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { endpoint } from "../../../utils";
import type { SebaranKegiatanPendukung } from "@/lib/types/sebaran_kegiatan_pendukung";
import { useGetQuery } from "@/hooks/use-get-query";
import _ from "lodash";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { joinNullable } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";

export default function Index({ id_kegiatan_pendukung }: { id_kegiatan_pendukung: string }) {
   const { results: contentDetail, isLoading: isLoadingDetail } = useGetQuery<
      SebaranKegiatanPendukung & {
         id_fakultas: string;
         fakultas: {
            nama: string;
         };
      }
   >({
      endpoint: `${endpoint}/data-kegiatan/sebaran-prodi`,
      params: { id_kegiatan_pendukung },
      usePagination: false,
   });

   const groupByFakultas = _.groupBy(contentDetail, "program_studi.id_fakultas");

   return (
      <Skeleton loading={isLoadingDetail} name="perkuliahan_kegiatan_pendukung_detail_data_kegiatan_sebaran_prodi">
         <FieldSet className="mt-4">
            <FieldLegend>Sebaran Program Studi</FieldLegend>
            <FieldGroup className="gap-1">
               {Object.keys(groupByFakultas).map((id_fakultas, index) => {
                  const fakultas = contentDetail.find((e) => e.program_studi.id_fakultas === id_fakultas);
                  const groupItems = groupByFakultas[id_fakultas];

                  return (
                     <div key={id_fakultas} className={index !== 0 ? "mt-4" : ""}>
                        <div className="flex items-center gap-2">
                           <FieldGroup>
                              <Field orientation="horizontal">
                                 <Checkbox id={`fakultas-${id_fakultas}`} checked={true} />
                                 <Label htmlFor={`fakultas-${id_fakultas}`}>{fakultas?.program_studi?.fakultas?.nama}</Label>
                              </Field>
                           </FieldGroup>
                        </div>

                        <div className="ml-6 mt-1 grid grid-cols-2 gap-x-10 gap-y-1">
                           {groupItems.map((item) => {
                              return (
                                 <FieldGroup key={`program-studi-${item.id_program_studi}`}>
                                    <Field orientation="horizontal">
                                       <Checkbox id={`program-studi-${item.id_program_studi}`} checked={true} />
                                       <Label htmlFor={`program-studi-${item.id_program_studi}`}>
                                          {joinNullable(item?.program_studi?.tingkat_pend?.jenjang, item?.program_studi?.nama)}
                                       </Label>
                                    </Field>
                                 </FieldGroup>
                              );
                           })}
                        </div>
                     </div>
                  );
               })}
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
