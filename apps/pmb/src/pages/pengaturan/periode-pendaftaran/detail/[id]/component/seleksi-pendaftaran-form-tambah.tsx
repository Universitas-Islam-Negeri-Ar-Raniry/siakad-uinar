import { DataTable } from "@/components/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defineColumns } from "@/lib/define-columns";
import { cn, formatNumber } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useMemo } from "react";
import { seleksiPendaftaranEndpoint } from "../../../utils";
import { seleksiPendaftaranRefetchQuery } from "./use-seleksi-pendaftaran";
import {
   SELEKSI_PENDAFTARAN_FORM_ID,
   useSeleksiPendaftaranForm,
   validatePersentase,
   validateUrutan,
   type SeleksiPendaftaranFormProps,
} from "./use-seleksi-pendaftaran-form";

type SeleksiItem = {
   id_jenis_seleksi: string;
   urutan: string;
   persentase: string;
};

type FormValues = {
   /** Jenis seleksi yang dicentang; disimpan sekaligus. */
   seleksi: SeleksiItem[];
};

const defaultValues: FormValues = {
   seleksi: [],
};

/** Baris tabel: jenis seleksi yang belum terdaftar beserta posisinya di `seleksi` (-1 bila tidak dicentang). */
type Row = { value: string; kode: string; nama: string; label: string; position: number };

/** Sel kosong untuk jenis seleksi yang tidak dicentang. */
const Kosong = () => <span className="text-muted-foreground">-</span>;

/** Tambah beberapa tahapan seleksi sekaligus; urutan dan bobot diisi per jenis seleksi. Jadwal diatur di tab Jadwal Seleksi. */
export default function SeleksiPendaftaranFormTambah({
   idPeriodePendaftaran: id,
   onSuccess,
   onPendingChange,
}: Readonly<SeleksiPendaftaranFormProps>) {
   const { isLoading, optionsJenisSeleksi, totalPersentaseLain, sisaPersentase, usedUrutan, optionsUrutan } = useSeleksiPendaftaranForm(id);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            seleksi: value.seleksi.map((item) => ({
               id_jenis_seleksi: item.id_jenis_seleksi,
               urutan: Number(item.urutan),
               persentase: Number(item.persentase),
            })),
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: seleksiPendaftaranEndpoint,
      refetchQuery: seleksiPendaftaranRefetchQuery,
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
            // Jenis seleksi baru langsung diberi urutan berikutnya setelah seleksi yang ada & yang sudah dicentang.
            const urutan = [...usedUrutan, ...form.getFieldValue("seleksi").map((item) => Number(item.urutan) || 0)];

            form.pushFieldValue("seleksi", {
               id_jenis_seleksi: row.value,
               urutan: String(Math.max(0, ...urutan) + 1),
               persentase: "",
            });
         } else if (!checked && row.position !== -1) {
            void form.removeFieldValue("seleksi", row.position);
         }
      },
      [form, usedUrutan],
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
               id: "jenis_seleksi",
               header: "jenis seleksi",
               cell: ({ row }) => {
                  const { position, kode, nama } = row.original;
                  const text = (
                     <div className={cn(position === -1 && "text-muted-foreground")}>
                        <div className="font-medium">{nama}</div>
                        <div className="text-xs text-muted-foreground">{kode}</div>
                     </div>
                  );

                  if (position === -1) return <div className="min-w-40 whitespace-normal">{text}</div>;

                  return (
                     // Field ini hanya menampung error server per baris (mis. sudah terdaftar).
                     <form.Field name={`seleksi[${position}].id_jenis_seleksi`}>
                        {(field) => (
                           <div className="min-w-40 whitespace-normal">
                              {text}
                              {getFieldError(field) && <FieldError>{getFieldError(field)}</FieldError>}
                           </div>
                        )}
                     </form.Field>
                  );
               },
            },
            {
               id: "urutan",
               header: "urutan *",
               cell: ({ row }) => {
                  const { position } = row.original;
                  if (position === -1) return <Kosong />;

                  return (
                     <form.AppField
                        name={`seleksi[${position}].urutan`}
                        validators={{
                           onChange: ({ value, fieldApi }) => {
                              const error = validateUrutan(value);
                              if (error) return error;

                              const number = Number(value);
                              if (usedUrutan.has(number)) return "Urutan sudah dipakai seleksi lain.";

                              const kembar = fieldApi.form
                                 .getFieldValue("seleksi")
                                 .some((item, index) => index !== position && Number(item.urutan) === number);
                              return kembar ? "Urutan dipakai lebih dari sekali." : undefined;
                           },
                        }}
                     >
                        {(field) => <field.Select col="12" placeholder="Pilih" options={optionsUrutan} error={getFieldError(field)} />}
                     </form.AppField>
                  );
               },
               meta: { className: "min-w-24 text-center" },
            },
            {
               id: "persentase",
               header: "persentase *",
               cell: ({ row }) => {
                  const { position } = row.original;
                  if (position === -1) return <Kosong />;

                  return (
                     <form.AppField
                        name={`seleksi[${position}].persentase`}
                        validators={{
                           onChange: ({ value, fieldApi }) => {
                              const error = validatePersentase(value);
                              if (error) return error;

                              const totalBaru = fieldApi.form
                                 .getFieldValue("seleksi")
                                 .reduce(
                                    (total, item, index) => total + (index === position ? Number(value) : Number(item.persentase) || 0),
                                    0,
                                 );
                              return totalPersentaseLain + totalBaru > 100
                                 ? `Total melebihi sisa persentase (${formatNumber(sisaPersentase)}%).`
                                 : undefined;
                           },
                        }}
                     >
                        {(field) => <field.InputGroup col="12" type="number" placeholder="0" groupAddon="%" error={getFieldError(field)} />}
                     </form.AppField>
                  );
               },
               meta: { className: "min-w-32 text-center" },
            },
         ]),
      [form, togglePakai, usedUrutan, optionsUrutan, totalPersentaseLain, sisaPersentase],
   );

   return (
      <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_seleksi_pendaftaran_forms">
         <form
            id={SELEKSI_PENDAFTARAN_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Tambah Tahapan Seleksi</FieldLegend>
                  <FieldDescription>
                     Centang jenis seleksi yang diikuti pendaftar, lalu isi urutan dan bobotnya. Semua centang disimpan sekaligus. Ruang dan
                     jadwal tiap jenis program diatur di tab Jadwal Seleksi. Kolom bertanda * wajib diisi.
                  </FieldDescription>
               </div>
               <form.AppField
                  name="seleksi"
                  mode="array"
                  validators={{
                     onChange: ({ value }) => (value.length > 0 ? undefined : "Centang minimal satu jenis seleksi."),
                  }}
               >
                  {(arrayField) => {
                     const selected = arrayField.state.value;
                     const rows: Row[] = optionsJenisSeleksi.map((item) => ({
                        ...item,
                        position: selected.findIndex((seleksi) => seleksi.id_jenis_seleksi === item.value),
                     }));
                     const totalBaru = selected.reduce((total, item) => total + (Number(item.persentase) || 0), 0);
                     const totalBobot = totalPersentaseLain + totalBaru;

                     return (
                        <div className="space-y-2">
                           <p className="text-sm text-muted-foreground">
                              {selected.length} dari {optionsJenisSeleksi.length} jenis seleksi dicentang. Total bobot{" "}
                              <span className={cn("font-medium tabular-nums", totalBobot > 100 ? "text-destructive" : "text-foreground")}>
                                 {formatNumber(totalBobot)}%
                              </span>{" "}
                              (sisa sebelum ditambah {formatNumber(sisaPersentase)}%). Jenis seleksi yang sudah terdaftar tidak ditampilkan.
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
