import { FieldGroup, FieldSet } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type ContentOptions, type FilterPencarian } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import Combobox from "@/components/forms/combobox";
import { Skeleton } from "boneyard-js/react";

export default function Filter({ pencarian, setPencarian, handleSearch, params, setParams }: FilterPencarian) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
      })) ?? [],
      "value",
      "label",
   );
   const optionsKurikulum = useSelectOptions(contentOptions?.kurikulum ?? [], "id", "tahun");

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_kelas_pemutihan_nilai_filter">
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <div className="col-12 col-md-2">
                     <InputGroup>
                        <InputGroupInput placeholder="Pencarian..." value={pencarian} onChange={(e) => setPencarian?.(e.target.value)} />
                        <InputGroupAddon align="inline-end">
                           <InputGroupButton variant="secondary" onClick={handleSearch}>
                              Cari
                           </InputGroupButton>
                        </InputGroupAddon>
                     </InputGroup>
                  </div>
                  <div className="col-12 col-md-2">
                     <Combobox
                        placeholder="Kurikulum"
                        options={optionsKurikulum}
                        value={params?.id_tahun_kurikulum ? params?.id_tahun_kurikulum : ""}
                        onChange={(value) => setParams?.((prev) => ({ ...prev, id_tahun_kurikulum: value }))}
                     />
                  </div>
                  <div className="col-12 col-md-3">
                     <Combobox
                        placeholder="Program Studi"
                        options={optionProgramStudi}
                        value={params?.id_program_studi ? params?.id_program_studi : ""}
                        onChange={(value) => setParams?.((prev) => ({ ...prev, id_program_studi: value }))}
                     />
                  </div>
               </div>
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
