import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { proposalTugasAkhirFormDefaults, type ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import { useDeferredValue, useState } from "react";
import { endpoint } from "../utils";
import { enumToLabel, joinNullable, omitKeys, useSelectOptions } from "@/lib/utils";
import { status_proposal_tugas_akhir } from "@/lib/types/status_proposal_tugas_akhir";

const labelMahasiswa = ({ nim, mahasiswa, program_studi }: RiwayatPendidikan) =>
   joinNullable(nim, mahasiswa?.nama_mahasiswa, `(${joinNullable(program_studi.tingkat_pend.jenjang, program_studi.nama)})`);

export const DefaultForms = withForm({
   defaultValues: proposalTugasAkhirFormDefaults,
   props: {} as {
      /** Diisi pada halaman ubah; mahasiswanya terkunci dan catatan bisa diisi. */
      proposal?: ProposalTugasAkhir;
   },
   render: function Render({ form, proposal }) {
      const [search, setSearch] = useState<string>("");

      const deferredSearch = useDeferredValue(search);

      const handleSearch = (value: string) => {
         setSearch(value);
      };

      const { content } = useGetQueryDetail<RiwayatPendidikan[]>({
         endpoint: `${endpoint}/cari-mahasiswa`,
         params: deferredSearch ? { search: deferredSearch } : {},
      });

      const optionsMahasiswa = useSelectOptions(
         proposal
            ? [{ value: proposal.id_riwayat_pendidikan, label: labelMahasiswa(proposal.riwayat_pendidikan) }]
            : (Array.isArray(content) ? content : []).map((item) => ({ value: String(item.id), label: labelMahasiswa(item) })),
         "value",
         "label",
      );
      const optionsStatus = useSelectOptions(
         Object.keys(omitKeys(status_proposal_tugas_akhir, proposal?.status === "DIAJUKAN" ? [] : ["DIAJUKAN"])).map((key) => ({
            value: key,
            label: enumToLabel(key),
         })),
         "value",
         "label",
      );

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="id_riwayat_pendidikan">
                     {(field) => (
                        <field.Combobox
                           col="8"
                           label="Mahasiswa"
                           error={getFieldError(field)}
                           onSearch={handleSearch}
                           options={optionsMahasiswa}
                           disabled={Boolean(proposal)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField name="tanggal_pengajuan">
                     {(field) => <field.DatePicker col="2" label="Tanggal Pengajuan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="status">
                     {(field) => <field.Select col="2" label="Status" error={getFieldError(field)} options={optionsStatus} />}
                  </form.AppField>
               </div>
               {proposal && (
                  <div className="row">
                     <form.AppField name="catatan">
                        {(field) => (
                           <field.TextArea
                              label="Catatan untuk mahasiswa (wajib bila Revisi atau Ditolak)"
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
               )}
               <div className="row">
                  <form.AppField name="topik">
                     {(field) => <field.Input col="6" label="Topik" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="topik_en">
                     {(field) => <field.Input col="6" label="Topik EN" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="judul">
                     {(field) => <field.Input col="6" label="Judul" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="judul_en">
                     {(field) => <field.Input col="6" label="Judul EN" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="abstrak">
                     {(field) => <field.TinymceEditor label="Abstrak" error={getFieldError(field)} height={300} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
