import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import type { LevelAturanTugasAkhir } from "@/lib/types/level_aturan_tugas_akhir";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsUniversitas = useSelectOptions(
      [
         {
            value: "UIN",
            label: "UIN Ar - Raniry Banda Aceh",
            level: "UNIVERSITAS",
         },
      ],
      "value",
      "label",
   );

   const optionsFakultas = useSelectOptions(
      contentOptions?.fakultas?.map((item) => ({
         ...item,
         level: "FAKULTAS",
      })) ?? [],
      "id",
      "nama",
   );

   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         ...item,
         label: joinNullable(item?.tingkat_pend?.jenjang, item?.nama),
         level: "PROGRAM_STUDI",
      })) ?? [],
      "id",
      "label",
   );

   const optionsUnit = useSelectOptions(
      [...optionsUniversitas, ...optionsFakultas, ...optionsProgramStudi]?.map((item) => ({
         ...item,
         value: `${item.level}-${item.value}`,
         label: item.label,
      })),
      "value",
      "label",
   );

   const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");

   const optionsJenisAktivitas = useSelectOptions(contentOptions?.jenis_aktivitas_mahasiswa ?? [], "id", "nama");

   if (isLoadingOptions) {
      return <div>loading...</div>;
   }

   return (
      <div className="row mb-2">
         <div className="col-12 col-md-2">
            <InputGroup>
               <InputGroupInput placeholder="Pencarian..." value={search} onChange={(e) => setSearch(e.target.value)} />
               <InputGroupAddon align="inline-end">
                  <InputGroupButton variant="secondary" onClick={handleSearch}>
                     Cari
                  </InputGroupButton>
               </InputGroupAddon>
            </InputGroup>
         </div>
         <div className="col-12 col-md-2">
            <Combobox
               placeholder="Periode Mulai Berlaku"
               options={optionsPeriode}
               value={params.id_periode ? params.id_periode : ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_periode: value }))}
            />
         </div>
         <div className="col-12 col-md-3">
            <Combobox
               placeholder="Unit"
               options={optionsUnit}
               value={params.unit ? params.unit : ""}
               onChange={(value) => {
                  if (!value) {
                     setParams((prev) => ({ ...prev, level: "", unit: "", id_fakultas: "", id_program_studi: "" }));

                     return;
                  }

                  const level = value.split("-")[0] as LevelAturanTugasAkhir;
                  const id_unit = value.split("-")[1];

                  switch (level) {
                     case "FAKULTAS":
                        setParams((prev) => ({ ...prev, id_fakultas: id_unit }));
                        break;

                     case "PROGRAM_STUDI":
                        setParams((prev) => ({ ...prev, id_program_studi: id_unit }));
                        break;

                     default:
                        break;
                  }

                  setParams((prev) => ({ ...prev, level, unit: value }));
               }}
            />
         </div>
         <div className="col-12 col-md-3">
            <Combobox
               placeholder="Jenis Tugas Akhir"
               options={optionsJenisAktivitas}
               value={params.id_jenis_aktivitas_mahasiswa ? params.id_jenis_aktivitas_mahasiswa : ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_jenis_aktivitas_mahasiswa: value }))}
            />
         </div>
      </div>
   );
}
