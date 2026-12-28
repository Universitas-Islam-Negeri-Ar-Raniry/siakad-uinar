import { DataTable } from "@/components/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defineColumns } from "@/lib/define-columns";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { cn, enumToLabel } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Check, Minus, Search } from "lucide-react";
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { kuesionerPendaftaranEndpoint, type KuesionerPmbOption } from "../../../utils";
import { kuesionerRefetchQuery } from "./use-kuesioner";
import { KUESIONER_FORM_ID, useKuesionerForm, type KuesionerFormProps } from "./use-kuesioner-form";

type KuesionerItem = { id_kuesioner_pmb: string };

type FormValues = {
   /** Kuesioner yang dicentang; disimpan sekaligus. */
   kuesioner: KuesionerItem[];
};

const defaultValues: FormValues = {
   kuesioner: [],
};

/** Baris tabel: kuesioner yang belum terpasang beserta posisinya di `kuesioner` (-1 bila tidak dicentang). */
type Row = KuesionerPmbOption & { value: string; label: string; position: number };

/** Tambah beberapa kuesioner PMB sekaligus ke periode pendaftaran. */
export default function KuesionerFormTambah({ idPeriodePendaftaran: id, onSuccess, onPendingChange }: Readonly<KuesionerFormProps>) {
   const { isLoading, optionsKuesioner } = useKuesionerForm(id);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            kuesioner: value.kuesioner,
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: kuesionerPendaftaranEndpoint,
      refetchQuery: kuesionerRefetchQuery,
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

   // Pencarian lokal pada kode/pertanyaan; kuesioner yang dicentang tetap tersimpan walau tersembunyi oleh filter.
   const [search, setSearch] = useState("");
   const keyword = useDeferredValue(search.trim().toLowerCase());

   const togglePakai = useCallback(
      (row: Row, checked: boolean) => {
         if (checked && row.position === -1) {
            form.pushFieldValue("kuesioner", { id_kuesioner_pmb: row.value });
         } else if (!checked && row.position !== -1) {
            void form.removeFieldValue("kuesioner", row.position);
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
                     aria-label={`Pakai kuesioner ${row.original.kode}`}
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
               id: "pertanyaan",
               header: "pertanyaan",
               cell: ({ row }) => {
                  const { position, pertanyaan } = row.original;
                  const text = <div className={cn("font-medium", position === -1 && "text-muted-foreground")}>{pertanyaan}</div>;

                  if (position === -1) return <div className="min-w-0 whitespace-normal">{text}</div>;

                  return (
                     // Field ini hanya menampung error server per kuesioner (mis. sudah terdaftar).
                     <form.Field name={`kuesioner[${position}].id_kuesioner_pmb`}>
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
               id: "jenis_pertanyaan",
               header: "jenis",
               cell: ({ row }) => {
                  const jenis = row.original.jenis_pertanyaan;
                  return jenis ? enumToLabel(jenis) : <span className="text-muted-foreground">-</span>;
               },
               meta: { className: "w-40" },
            },
            {
               id: "wajib",
               header: "wajib",
               cell: ({ row }) =>
                  row.original.wajib === iya_tidak.IYA ? (
                     <Check className="mx-auto size-4 stroke-3 text-primary" aria-label="Ya" />
                  ) : (
                     <Minus className="mx-auto size-4 text-muted-foreground" aria-label="Tidak" />
                  ),
               meta: { className: "w-24 text-center" },
            },
         ]),
      [form, togglePakai],
   );

   return (
      <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_kuesioner_forms">
         <form
            id={KUESIONER_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Tambah Kuesioner</FieldLegend>
                  <FieldDescription>
                     Centang kuesioner PMB yang diisi pendaftar pada periode ini. Semua centang disimpan sekaligus.
                  </FieldDescription>
               </div>
               <form.AppField
                  name="kuesioner"
                  mode="array"
                  validators={{
                     onChange: ({ value }) => (value.length > 0 ? undefined : "Centang minimal satu kuesioner."),
                  }}
               >
                  {(arrayField) => {
                     const selected = arrayField.state.value;
                     const rows: Row[] = optionsKuesioner
                        .filter(
                           (item) =>
                              !keyword || item.kode.toLowerCase().includes(keyword) || item.pertanyaan.toLowerCase().includes(keyword),
                        )
                        .map((item) => ({
                           ...item,
                           position: selected.findIndex((kuesioner) => kuesioner.id_kuesioner_pmb === item.value),
                        }));

                     return (
                        <div className="space-y-2">
                           <InputGroup className="md:max-w-sm">
                              <InputGroupAddon>
                                 <Search aria-hidden="true" />
                              </InputGroupAddon>
                              <InputGroupInput
                                 type="search"
                                 placeholder="Cari kode atau pertanyaan"
                                 aria-label="Cari kuesioner"
                                 value={search}
                                 onChange={(e) => setSearch(e.target.value)}
                                 // Enter di dalam <form> akan men-submit form; di sini cukup menyaring.
                                 onKeyDown={(e) => {
                                    if (e.key === "Enter") e.preventDefault();
                                 }}
                              />
                           </InputGroup>
                           <p className="text-sm text-muted-foreground">
                              {selected.length} dari {optionsKuesioner.length} kuesioner dicentang
                              {keyword ? `, ${rows.length} sesuai pencarian` : ""}. Kuesioner yang sudah terpasang pada periode ini tidak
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
