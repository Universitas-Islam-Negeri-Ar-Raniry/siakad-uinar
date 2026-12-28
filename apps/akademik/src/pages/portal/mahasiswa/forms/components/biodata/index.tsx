import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { JenisKelamin } from "@/lib/types/jeniskelamin";
import { composeValidators, maxLength, minLength, notInList, required, validEmail } from "@/hooks/validation-schema";
import { useDeferredValue, useState } from "react";
import { useGetQuery } from "@/hooks/use-get-query";
import type { Wilayah } from "@/lib/types/wilayah";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { appFormsValues, endpoint, type ContentDetail, type ContentOptions } from "../../utils";

export const BiodataForms = withForm({
   defaultValues: appFormsValues,
   props: {
      contentOptions: {} as ContentOptions,
      contentDetail: {} as ContentDetail,
   },
   render: function Render({ form, contentOptions, contentDetail }) {
      const [cariKecamatan, setCariKecamatan] = useState<string>("");

      const deferredCariKecamatan = useDeferredValue(cariKecamatan);

      const selectedKecamatan = [
         {
            value: String(contentDetail?.mahasiswa?.id_wilayah),
            label: joinNullable(
               contentDetail?.mahasiswa?.wilayah?.nama,
               contentDetail?.mahasiswa?.wilayah?.wilayah?.nama,
               contentDetail?.mahasiswa?.wilayah?.wilayah?.wilayah?.nama,
            ),
         },
      ];

      const { results, isLoading } = useGetQuery<Wilayah>({
         endpoint: `${endpoint}/cari-kecamatan`,
         params: { query: deferredCariKecamatan },
         enabled: Boolean(deferredCariKecamatan.length >= 3),
         usePagination: false,
      });

      const mappingKecamatan = results?.map((item) => ({
         value: item.id,
         label: joinNullable(item.wilayah?.wilayah?.nama, item.wilayah?.nama, item.nama),
      }));

      const optionsKecamatan = [...useSelectOptions(mappingKecamatan, "value", "label"), ...selectedKecamatan];
      const optionsJenisKelamin = useSelectOptions(
         Object.keys(JenisKelamin).map((item) => ({
            value: String(item),
            label: item === "L" ? "Laki - Laki" : "Perempuan",
         })),
         "value",
         "label",
      );
      const optionsAgama = useSelectOptions(contentOptions.agama, "id", "nama");
      const optionsNegara = useSelectOptions(contentOptions.negara, "id", "nama");
      const optionsJenisTinggal = useSelectOptions(contentOptions.jenis_tinggal, "id", "nama");
      const optionsAlatTransportasi = useSelectOptions(contentOptions.alat_transportasi, "id", "nama");
      const optionsPenerimaKPS = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({
            value: String(item),
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );
      const optionsKebutuhanKhusus = useSelectOptions(contentOptions?.kebutuhan_khusus, "id", "nama");

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Biodata Mahasiswa</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="mahasiswa.nama_mahasiswa"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Nama Mahasiswa" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.jenis_kelamin"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisKelamin))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Jenis Kelamin" error={getFieldError(field)} options={optionsJenisKelamin} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.tempat_lahir"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Tempat Lahir" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.tanggal_lahir"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Lahir" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.id_agama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsAgama))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Agama" error={getFieldError(field)} options={optionsAgama} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="mahasiswa.nik"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(
                              required,
                              (val) => minLength(val, 16),
                              (val) => maxLength(val, 16),
                           )(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="NIK" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.nisn"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => maxLength(val, 10))(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="NISN" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.npwp"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => maxLength(val, 16))(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="NPWP" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.id_negara"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox col="2" label="Kewarganegaraan" error={getFieldError(field)} options={optionsNegara} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.jalan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="4" label="Jalan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="mahasiswa.dusun">
                     {(field) => <field.Input col="2" label="Dusun" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.rt"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => maxLength(val, 2))(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="1" label="RT" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.rw"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => maxLength(val, 2))(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="1" label="RW" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.kelurahan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Kelurahan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.kode_pos"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(
                              required,
                              (val) => minLength(val, 5),
                              (val) => maxLength(val, 5),
                           )(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="1" label="Kode Pos" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.id_wilayah"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsKecamatan))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           col="4"
                           label="Kecamatan"
                           error={getFieldError(field)}
                           isLoading={isLoading}
                           options={optionsKecamatan}
                           onSearch={setCariKecamatan}
                        />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="mahasiswa.id_jenis_tinggal"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisTinggal))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Jenis Tinggal" error={getFieldError(field)} options={optionsJenisTinggal} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.id_alat_transportasi"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsAlatTransportasi))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="3" label="Alat Transportasi" error={getFieldError(field)} options={optionsAlatTransportasi} />
                     )}
                  </form.AppField>
                  <form.AppField name="mahasiswa.telepon">
                     {(field) => <field.Input col="2" label="Nomor Telepon" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.handphone"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Nomor HP" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.email"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, validEmail)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Email" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="mahasiswa.penerima_kps"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPenerimaKPS))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Penerima KPS?" error={getFieldError(field)} options={optionsPenerimaKPS} />}
                  </form.AppField>
                  <form.Subscribe selector={(state) => state.values.mahasiswa.penerima_kps}>
                     {(penerima_kps) => {
                        return (
                           <form.AppField
                              name="mahasiswa.nomor_kps"
                              validators={{
                                 onChangeListenTo: ["mahasiswa.penerima_kps"],
                                 onChange: ({ value, fieldApi }) => {
                                    if (fieldApi.form.getFieldValue("mahasiswa.penerima_kps") === "IYA") {
                                       return composeValidators(required)(String(value));
                                    }

                                    return undefined;
                                 },
                              }}
                           >
                              {(field) => (
                                 <field.Input
                                    col="2"
                                    label="Nomor KPS"
                                    error={getFieldError(field)}
                                    disabled={["", "TIDAK"].includes(penerima_kps)}
                                 />
                              )}
                           </form.AppField>
                        );
                     }}
                  </form.Subscribe>
                  <form.AppField
                     name="mahasiswa.email_campus"
                     validators={{
                        onChange: ({ value }) => composeValidators(validEmail)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Email Kampus" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="mahasiswa.id_kebutuhan_khusus"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsKebutuhanKhusus))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox col="3" label="Kebutuhan Khusus" error={getFieldError(field)} options={optionsKebutuhanKhusus} />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
