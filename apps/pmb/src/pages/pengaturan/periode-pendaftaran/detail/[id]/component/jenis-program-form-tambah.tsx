import { DataTable } from "@/components/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defineColumns } from "@/lib/define-columns";
import { cn } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useMemo } from "react";
import { emptyJenisProgram, jenisProgramEndpoint, type JenisProgramFormValue } from "../../../utils";
import { jenisProgramRefetchQuery } from "./use-jenis-program";
import {
   JENIS_PROGRAM_FORM_ID,
   jumlahPilihanOptions,
   pilihanWajibOptions,
   requiredText,
   useJenisProgramForm,
   validatePilihanWajib,
   type JenisProgramFormProps,
} from "./use-jenis-program-form";

type FormValues = {
   /** Jenis program yang dicentang; disimpan sekaligus. */
   jenis_program: JenisProgramFormValue[];
};

const defaultValues: FormValues = {
   jenis_program: [],
};

/** Baris tabel: jenis program yang belum terdaftar beserta posisinya di `jenis_program` (-1 bila tidak dicentang). */
type Row = { value: string; kode: string; nama: string; label: string; position: number };

/** Sel kosong untuk jenis program yang tidak dicentang. */
const Kosong = () => <span className="text-muted-foreground">-</span>;

/** Tambah beberapa jenis program sekaligus; jumlah pilihan & pilihan wajib diisi per jenis program. */
export default function JenisProgramFormTambah({ idPeriodePendaftaran: id, onSuccess, onPendingChange }: Readonly<JenisProgramFormProps>) {
   const { isLoading, optionsJenisProgram } = useJenisProgramForm(id);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            jenis_program: value.jenis_program.map((item) => ({
               id_jenis_program: item.id_jenis_program,
               jumlah_pilihan: Number(item.jumlah_pilihan),
               jumlah_pilihan_wajib: Number(item.jumlah_pilihan_wajib),
            })),
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: jenisProgramEndpoint,
      refetchQuery: jenisProgramRefetchQuery(id),
      redirect: false,
      onSuccessCallback: ({ success }) => {
         if (success) onSuccess();
      },
   });

   // Tombol Simpan ada di header kartu detail, jadi status menyimpan diteruskan ke induk.
   useEffect(() => {
      onPendingChange(isPending);
      return () => onPendingChange(false);
   }, [isPending, onPendingChange]);

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const togglePakai = useCallback(
      (row: Row, checked: boolean) => {
         if (checked && row.position === -1) {
            form.pushFieldValue("jenis_program", { ...emptyJenisProgram, id_jenis_program: row.value });
         } else if (!checked && row.position !== -1) {
            void form.removeFieldValue("jenis_program", row.position);
         }
      },
      [form],
   );

   // Kolom dibuat sekali (useMemo): definisi cell yang berubah tiap render membuat field di-remount
   // oleh flexRender. Karena itu cell membaca/menulis nilai lewat API form, bukan closure state array.
   const columns = useMemo(
      () =>
         defineColumns<Row>()([
            {
               id: "pakai",
               header: "pakai",
               cell: ({ row }) => (
                  <Checkbox
                     className="mx-auto"
                     checked={row.original.position !== -1}
                     onCheckedChange={(checked) => togglePakai(row.original, checked === true)}
                     aria-label={`Pakai ${row.original.label}`}
                  />
               ),
               meta: { className: "w-16 text-center" },
            },
            {
               id: "kode",
               header: "kode",
               cell: ({ row }) => (
                  <span className={cn("font-mono tabular-nums", row.original.position === -1 && "text-muted-foreground")}>
                     {row.original.kode}
                  </span>
               ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "jenis_program",
               header: "jenis program",
               cell: ({ row }) => {
                  const { position, nama } = row.original;
                  const text = <div className={cn("font-medium", position === -1 && "text-muted-foreground")}>{nama}</div>;

                  if (position === -1) return <div className="min-w-0 whitespace-normal">{text}</div>;

                  return (
                     // Field ini hanya menampung error server per baris (mis. sudah terdaftar).
                     <form.Field name={`jenis_program[${position}].id_jenis_program`}>
                        {(field) => (
                           <div className="min-w-0 whitespace-normal">
                              {text}
                              {getFieldError(field) && <FieldError>{getFieldError(field)}</FieldError>}
                           </div>
                        )}
                     </form.Field>
                  );
               },
            },
            {
               id: "jumlah_pilihan",
               header: "jumlah pilihan *",
               cell: ({ row }) => {
                  const { position } = row.original;
                  if (position === -1) return <Kosong />;

                  return (
                     <form.AppField
                        name={`jenis_program[${position}].jumlah_pilihan`}
                        validators={{ onChange: ({ value }) => requiredText(value) }}
                     >
                        {(field) => (
                           <field.Select col="12" placeholder="Pilih" options={jumlahPilihanOptions} error={getFieldError(field)} />
                        )}
                     </form.AppField>
                  );
               },
               meta: { className: "w-44 text-center" },
            },
            {
               id: "jumlah_pilihan_wajib",
               header: "pilihan wajib *",
               cell: ({ row }) => {
                  const { position } = row.original;
                  if (position === -1) return <Kosong />;

                  return (
                     <form.AppField
                        name={`jenis_program[${position}].jumlah_pilihan_wajib`}
                        validators={{
                           onChangeListenTo: [`jenis_program[${position}].jumlah_pilihan`],
                           onChange: ({ value, fieldApi }) =>
                              validatePilihanWajib(value, fieldApi.form.getFieldValue(`jenis_program[${position}].jumlah_pilihan`)),
                        }}
                     >
                        {(field) => (
                           <field.Select col="12" placeholder="Pilih" options={pilihanWajibOptions} error={getFieldError(field)} />
                        )}
                     </form.AppField>
                  );
               },
               meta: { className: "w-44 text-center" },
            },
         ]),
      [form, togglePakai],
   );

   return (
      <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_jenis_program_forms">
         <form
            id={JENIS_PROGRAM_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Tambah Jenis Program</FieldLegend>
                  <FieldDescription>
                     Centang jenis program yang dapat dipilih pendaftar, lalu atur jumlah pilihan dan pilihan wajibnya. Semua centang
                     disimpan sekaligus. Kolom bertanda * wajib diisi.
                  </FieldDescription>
               </div>
               <form.AppField
                  name="jenis_program"
                  mode="array"
                  validators={{
                     onChange: ({ value }) => (value.length > 0 ? undefined : "Centang minimal satu jenis program."),
                  }}
               >
                  {(arrayField) => {
                     if (optionsJenisProgram.length === 0) {
                        return <p className="text-sm text-muted-foreground">Semua jenis program sudah terdaftar pada periode ini.</p>;
                     }

                     const selected = arrayField.state.value;
                     const rows: Row[] = optionsJenisProgram.map((item) => ({
                        ...item,
                        position: selected.findIndex((jenis) => jenis.id_jenis_program === item.value),
                     }));

                     return (
                        <div className="space-y-2">
                           <p className="text-sm text-muted-foreground">
                              {selected.length} dari {optionsJenisProgram.length} jenis program dicentang. Jenis program yang sudah
                              terdaftar tidak ditampilkan.
                           </p>
                           <div className="overflow-x-auto">
                              <DataTable
                                 columns={columns}
                                 data={rows}
                                 total={rows.length}
                                 usePagination={false}
                                 getRowId={(row) => row.value}
                                 rowClassName={(row) => (row.position !== -1 ? "bg-primary/5" : "")}
                              />
                           </div>
                           {getFieldError(arrayField) && <FieldError>{getFieldError(arrayField)}</FieldError>}
                        </div>
                     );
                  }}
               </form.AppField>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
