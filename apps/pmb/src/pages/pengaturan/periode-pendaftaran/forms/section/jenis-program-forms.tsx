import { DataTable } from "@/components/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { defineColumns } from "@/lib/define-columns";
import { useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import { defaultValues, emptyJenisProgram, type KodeNamaOption } from "../../utils";

/** Membuat opsi angka 1..max untuk Select. */
const rangeOptions = (max: number) => Array.from({ length: max }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }));

const jumlahPilihanOptions = rangeOptions(5);
const pilihanWajibOptions = rangeOptions(15);

/** Baris tabel: master jenis program beserta posisinya di `jenis_program` (-1 bila tidak dipakai). */
type Row = KodeNamaOption & { position: number };

export const JenisProgramForms = withForm({
   defaultValues,
   props: {
      jenisProgram: [] as KodeNamaOption[],
   },
   render: function Render({ form, jenisProgram }) {
      // Kolom dibuat sekali (useMemo): definisi cell yang berubah tiap render membuat field di-remount
      // oleh flexRender. Karena itu cell membaca/menulis nilai lewat API form, bukan closure state array.
      const togglePakai = useCallback(
         (row: Row, checked: boolean) => {
            if (checked && row.position === -1) {
               form.pushFieldValue("jenis_program", { ...emptyJenisProgram, id_jenis_program: row.id });
            } else if (!checked && row.position !== -1) {
               void form.removeFieldValue("jenis_program", row.position);
            }
         },
         [form],
      );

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
                        aria-label={`Pakai ${row.original.nama}`}
                     />
                  ),
                  meta: { className: "w-16 text-center" },
               },
               {
                  id: "jenis_program",
                  header: "jenis program",
                  cell: ({ row }) => (
                     <div className={cn("min-w-0", row.original.position === -1 && "text-muted-foreground")}>
                        <div className="font-medium">{row.original.nama}</div>
                        <div className="text-xs text-muted-foreground">{row.original.kode}</div>
                     </div>
                  ),
               },
               {
                  id: "jumlah_pilihan",
                  header: "jumlah pilihan",
                  cell: ({ row }) => {
                     const { position } = row.original;
                     if (position === -1) return <span className="text-muted-foreground">-</span>;

                     return (
                        <form.AppField
                           name={`jenis_program[${position}].jumlah_pilihan`}
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Select col="12" placeholder="Pilih" options={jumlahPilihanOptions} error={getFieldError(field)} />
                           )}
                        </form.AppField>
                     );
                  },
                  meta: { className: "w-40 text-center" },
               },
               {
                  id: "jumlah_pilihan_wajib",
                  header: "pilihan wajib",
                  cell: ({ row }) => {
                     const { position } = row.original;
                     if (position === -1) return <span className="text-muted-foreground">-</span>;

                     return (
                        <form.AppField
                           name={`jenis_program[${position}].jumlah_pilihan_wajib`}
                           validators={{
                              onChangeListenTo: [`jenis_program[${position}].jumlah_pilihan`],
                              onChange: ({ value, fieldApi }) =>
                                 composeValidators(required)(String(value)) ??
                                 (Number(value) > Number(fieldApi.form.getFieldValue(`jenis_program[${position}].jumlah_pilihan`))
                                    ? "Tidak boleh melebihi jumlah pilihan."
                                    : undefined),
                           }}
                        >
                           {(field) => (
                              <field.Select col="12" placeholder="Pilih" options={pilihanWajibOptions} error={getFieldError(field)} />
                           )}
                        </form.AppField>
                     );
                  },
                  meta: { className: "w-40 text-center" },
               },
            ]),
         [togglePakai, form],
      );

      // Seluruh jenis program ditampilkan; hanya yang dicentang "pakai" yang masuk ke `jenis_program`.
      return (
         <form.AppField name="jenis_program">
            {(arrayField) => {
               const selected = arrayField.state.value;

               const rows: Row[] = jenisProgram.map((item) => ({
                  ...item,
                  position: selected.findIndex((program) => program.id_jenis_program === item.id),
               }));

               return (
                  <FieldSet>
                     <div className="space-y-1">
                        <FieldLegend>Jenis Program</FieldLegend>
                        <FieldDescription>
                           Centang jenis program yang dapat dipilih pendaftar beserta jumlah pilihannya. {selected.length} dari{" "}
                           {jenisProgram.length} jenis program dipakai.
                        </FieldDescription>
                     </div>

                     <div className="overflow-x-auto">
                        <DataTable
                           columns={columns}
                           data={rows}
                           total={rows.length}
                           usePagination={false}
                           getRowId={(row) => row.id}
                           rowClassName={(row) => (row.position !== -1 ? "bg-primary/5" : "")}
                        />
                     </div>
                  </FieldSet>
               );
            }}
         </form.AppField>
      );
   },
});
