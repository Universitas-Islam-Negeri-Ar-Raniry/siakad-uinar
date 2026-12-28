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
import { tarifFormulirEndpoint } from "../../../utils";
import { tarifFormulirRefetchQuery } from "./use-tarif-formulir";
import {
   TARIF_FORMULIR_FORM_ID,
   useTarifFormulirForm,
   validateNominal,
   validateTanggalAkhir,
   type TarifFormulirFormProps,
} from "./use-tarif-formulir-form";

type TarifItem = {
   id_jenis_program_periode_pendaftaran: string;
   nominal: string;
   tanggal_akhir: string;
};

type FormValues = {
   /** Jenis program yang dicentang; disimpan sekaligus. */
   tarif_formulir: TarifItem[];
};

const defaultValues: FormValues = {
   tarif_formulir: [],
};

/** Baris tabel: jenis program tanpa tarif beserta posisinya di `tarif_formulir` (-1 bila tidak dicentang). */
type Row = { value: string; kode: string; nama: string; label: string; position: number };

/** Sel kosong untuk jenis program yang tidak dicentang. */
const Kosong = () => <span className="text-muted-foreground">-</span>;

/** Tambah tarif formulir beberapa jenis program sekaligus; nominal & tanggal akhir diisi per jenis program. */
export default function TarifFormulirFormTambah({
   idPeriodePendaftaran: id,
   onSuccess,
   onPendingChange,
}: Readonly<TarifFormulirFormProps>) {
   const { isLoading, jumlahJenisProgram, optionsJenisProgram } = useTarifFormulirForm(id);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            tarif_formulir: value.tarif_formulir.map((item) => ({
               id_jenis_program_periode_pendaftaran: item.id_jenis_program_periode_pendaftaran,
               nominal: Number(item.nominal),
               tanggal_akhir: item.tanggal_akhir,
            })),
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: tarifFormulirEndpoint,
      refetchQuery: tarifFormulirRefetchQuery,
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
            form.pushFieldValue("tarif_formulir", { id_jenis_program_periode_pendaftaran: row.value, nominal: "", tanggal_akhir: "" });
         } else if (!checked && row.position !== -1) {
            void form.removeFieldValue("tarif_formulir", row.position);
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
               id: "jenis_program",
               header: "jenis program",
               cell: ({ row }) => {
                  const { position, kode, nama } = row.original;
                  const text = (
                     <div className={cn(position === -1 && "text-muted-foreground")}>
                        <div className="font-medium">{nama}</div>
                        <div className="text-xs text-muted-foreground">{kode}</div>
                     </div>
                  );

                  if (position === -1) return <div className="min-w-0 whitespace-normal">{text}</div>;

                  return (
                     // Field ini hanya menampung error server per baris (mis. sudah punya tarif).
                     <form.Field name={`tarif_formulir[${position}].id_jenis_program_periode_pendaftaran`}>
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
               id: "nominal",
               header: "nominal *",
               cell: ({ row }) => {
                  const { position } = row.original;
                  if (position === -1) return <Kosong />;

                  return (
                     <form.AppField
                        name={`tarif_formulir[${position}].nominal`}
                        validators={{ onChange: ({ value }) => validateNominal(value) }}
                     >
                        {(field) => (
                           <field.InputGroup col="12" type="number" placeholder="0" groupAddon="Rp" error={getFieldError(field)} />
                        )}
                     </form.AppField>
                  );
               },
               meta: { className: "w-56 text-center" },
            },
            {
               id: "tanggal_akhir",
               header: "tanggal akhir *",
               cell: ({ row }) => {
                  const { position } = row.original;
                  if (position === -1) return <Kosong />;

                  return (
                     <form.AppField
                        name={`tarif_formulir[${position}].tanggal_akhir`}
                        validators={{ onChange: ({ value }) => validateTanggalAkhir(value) }}
                     >
                        {(field) => <field.DatePicker col="12" error={getFieldError(field)} />}
                     </form.AppField>
                  );
               },
               meta: { className: "w-56 text-center" },
            },
         ]),
      [form, togglePakai],
   );

   const renderBody = (selected: TarifItem[]) => {
      if (jumlahJenisProgram === 0) {
         return (
            <p className="text-sm text-muted-foreground">
               Belum ada jenis program pada periode ini. Tambahkan jenis program terlebih dahulu.
            </p>
         );
      }

      if (optionsJenisProgram.length === 0) {
         return <p className="text-sm text-muted-foreground">Semua jenis program pada periode ini sudah memiliki tarif formulir.</p>;
      }

      const rows: Row[] = optionsJenisProgram.map((item) => ({
         ...item,
         position: selected.findIndex((tarif) => tarif.id_jenis_program_periode_pendaftaran === item.value),
      }));

      return (
         <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
               {selected.length} dari {optionsJenisProgram.length} jenis program dicentang. Jenis program yang sudah memiliki tarif tidak
               ditampilkan.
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
         </div>
      );
   };

   return (
      <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_tarif_formulir_forms">
         <form
            id={TARIF_FORMULIR_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Tambah Tarif Formulir</FieldLegend>
                  <FieldDescription>
                     Centang jenis program, lalu isi biaya formulir dan batas akhir pembayarannya. Semua centang disimpan sekaligus. Kolom
                     bertanda * wajib diisi.
                  </FieldDescription>
               </div>
               <form.AppField
                  name="tarif_formulir"
                  mode="array"
                  validators={{
                     onChange: ({ value }) => (value.length > 0 ? undefined : "Centang minimal satu jenis program."),
                  }}
               >
                  {(arrayField) => (
                     <>
                        {renderBody(arrayField.state.value)}
                        {getFieldError(arrayField) && <FieldError>{getFieldError(arrayField)}</FieldError>}
                     </>
                  )}
               </form.AppField>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
