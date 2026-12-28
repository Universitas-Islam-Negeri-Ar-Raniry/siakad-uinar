import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import DialogPengajaranDosen from "../../../../forms/component/dialog-pengajaran-dosen";
import { detailDefaultValues, ID_METODE_PEMBELAJARAN_DOSEN_TUNGGAL, type DetailFormValues } from "../../../../utils";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { useDeferredValue, useState } from "react";
import { useCariPegawai } from "@/lib/simpeg";
import { useSelectOptions } from "@/lib/utils";

export const DosenPengajarForms = withForm({
   defaultValues: detailDefaultValues("jadwal-perkuliahan") as DetailFormValues,
   props: {
      contentDetail: {} as KelasKuliahJadwal,
   },
   render: function Render({ form, contentDetail }) {
      const [cariPengajar, setCariPengajar] = useState<string>("");

      const deferredCariPengajar = useDeferredValue(cariPengajar);
      const pengajarQuery = deferredCariPengajar.length >= 3 ? deferredCariPengajar : undefined;

      const { data: daftarPengajar } = useCariPegawai(pengajarQuery);

      const optionsPengajar = useSelectOptions(daftarPengajar, "id", "id.nama");

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Dosen Pengajar</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="dosen_pengajar">
                     {(field) => (
                        <>
                           <field.Combobox
                              label="Dosen Pengajar"
                              col="8"
                              error={getFieldError(field)}
                              options={optionsPengajar}
                              disabled={
                                 contentDetail.kelas_kuliah_dosen_pengajar.id_metode_pembelajaran === ID_METODE_PEMBELAJARAN_DOSEN_TUNGGAL
                                    ? false
                                    : true
                              }
                              onSearch={setCariPengajar}
                           />
                           {(() => {
                              const dosen = form.getFieldValue("dosen_pengajar") as { value: string; label: string } | undefined;

                              const id_periode = String(contentDetail.kelas_kuliah.id_periode);

                              return dosen?.value && id_periode ? <DialogPengajaranDosen dosen={dosen} id_periode={id_periode} /> : null;
                           })()}
                        </>
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
