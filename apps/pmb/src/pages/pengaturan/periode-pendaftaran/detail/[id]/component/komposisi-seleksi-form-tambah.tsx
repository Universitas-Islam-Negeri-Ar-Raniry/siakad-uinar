import { DataTable, type DataTableGroupBy } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defineColumns } from "@/lib/define-columns";
import { cn } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { komposisiSeleksiPendaftaranEndpoint } from "../../../utils";
import { komposisiSeleksiRefetchQuery } from "./use-komposisi-seleksi";
import {
   KOMPOSISI_SELEKSI_FORM_ID,
   useKomposisiSeleksiForm,
   type KodeNamaOptionItem,
   type KomposisiSeleksiFormProps,
} from "./use-komposisi-seleksi-form";

type KomposisiSeleksiItem = {
   id_jenis_program_periode_pendaftaran: string;
   id_komposisi_seleksi: string;
   id_jenis_seleksi: string;
};

type FormValues = {
   /** Pasangan komposisi + jenis seleksi yang dicentang dari semua tab jenis program; disimpan sekaligus. */
   komposisi_seleksi: KomposisiSeleksiItem[];
};

const defaultValues: FormValues = {
   komposisi_seleksi: [],
};

/** Baris tabel: komposisi seleksi untuk jenis seleksi terpilih pada tab aktif beserta posisinya di `komposisi_seleksi` (-1 bila tidak dicentang). */
type Row = KodeNamaOptionItem & { idJenisProgram: string; jenisSeleksi: KodeNamaOptionItem; position: number };

/** Tambah komposisi seleksi sekaligus: per tab jenis program, centang komposisi seleksi yang dikelompokkan per jenis seleksi. */
export default function KomposisiSeleksiFormTambah({
   idPeriodePendaftaran: id,
   onSuccess,
   onPendingChange,
}: Readonly<KomposisiSeleksiFormProps>) {
   const {
      isLoading,
      optionsJenisProgram,
      optionsJenisSeleksi,
      getOptionsKomposisiSeleksi,
   } = useKomposisiSeleksiForm(id);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            komposisi_seleksi: value.komposisi_seleksi,
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: komposisiSeleksiPendaftaranEndpoint,
      refetchQuery: komposisiSeleksiRefetchQuery,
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

   const [tabJenisProgram, setTabJenisProgram] = useState("");
   const activeTab = optionsJenisProgram.some((item) => item.value === tabJenisProgram)
      ? tabJenisProgram
      : (optionsJenisProgram[0]?.value ?? "");

   // Pasangan jenis seleksi + komposisi yang belum terdaftar pada tab aktif, berurutan per jenis seleksi
   // (DataTable mengelompokkan baris yang berurutan).
   const pasanganTersedia = useMemo(
      () =>
         activeTab
            ? [...optionsJenisSeleksi]
                 .sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }))
                 .flatMap((jenisSeleksi) =>
                    getOptionsKomposisiSeleksi(activeTab, jenisSeleksi.value).map((komposisi) => ({ ...komposisi, jenisSeleksi })),
                 )
            : [],
      [getOptionsKomposisiSeleksi, optionsJenisSeleksi, activeTab],
   );

   const togglePakai = useCallback(
      (row: Row, checked: boolean) => {
         if (checked && row.position === -1) {
            form.pushFieldValue("komposisi_seleksi", {
               id_jenis_program_periode_pendaftaran: row.idJenisProgram,
               id_komposisi_seleksi: row.value,
               id_jenis_seleksi: row.jenisSeleksi.value,
            });
         } else if (!checked && row.position !== -1) {
            void form.removeFieldValue("komposisi_seleksi", row.position);
         }
      },
      [form],
   );

   /** Centang/lepas semua komposisi dalam satu kelompok jenis seleksi sekaligus. */
   const toggleGroup = useCallback(
      (rows: Row[], checked: boolean) => {
         form.setFieldValue("komposisi_seleksi", (prev) => {
            if (!checked) {
               const lepas = new Set(rows.filter((row) => row.position !== -1).map((row) => row.position));
               return prev.filter((_, index) => !lepas.has(index));
            }
            return [
               ...prev,
               ...rows
                  .filter((row) => row.position === -1)
                  .map((row) => ({
                     id_jenis_program_periode_pendaftaran: row.idJenisProgram,
                     id_komposisi_seleksi: row.value,
                     id_jenis_seleksi: row.jenisSeleksi.value,
                  })),
            ];
         });
      },
      [form],
   );

   const groupBy = useMemo<DataTableGroupBy<Row>>(
      () => ({
         getKey: (row) => row.jenisSeleksi.value,
         renderHeader: (rows) => {
            const jenisSeleksi = rows[0]?.jenisSeleksi;
            const dicentang = rows.filter((row) => row.position !== -1).length;
            const semua = rows.length > 0 && dicentang === rows.length;
            return (
               <div className="flex items-center gap-2">
                  <Checkbox
                     checked={semua ? true : dicentang > 0 ? "indeterminate" : false}
                     onCheckedChange={() => toggleGroup(rows, !semua)}
                     aria-label={`Centang semua komposisi untuk ${jenisSeleksi?.nama ?? "jenis seleksi ini"}`}
                     className="data-[state=indeterminate]:bg-primary/60 data-[state=indeterminate]:text-primary-foreground"
                  />
                  <span className="font-semibold text-foreground">{jenisSeleksi?.nama}</span>
                  <span className="font-mono text-xs text-muted-foreground">{jenisSeleksi?.kode}</span>
                  <span className="text-xs text-muted-foreground">
                     ({dicentang} dari {rows.length} komposisi dicentang)
                  </span>
               </div>
            );
         },
      }),
      [toggleGroup],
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
               id: "komposisi_seleksi",
               header: "komposisi seleksi",
               cell: ({ row }) => {
                  const { position, nama } = row.original;
                  const text = <div className={cn("font-medium", position === -1 && "text-muted-foreground")}>{nama}</div>;

                  if (position === -1) return <div className="min-w-0 whitespace-normal">{text}</div>;

                  return (
                     // Field ini hanya menampung error server per baris (mis. sudah terdaftar).
                     <form.Field name={`komposisi_seleksi[${position}].id_jenis_seleksi`}>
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
         ]),
      [form, togglePakai],
   );

   const renderBody = (selected: KomposisiSeleksiItem[]) => {
      if (optionsJenisProgram.length === 0) {
         return (
            <p className="text-sm text-muted-foreground">
               Belum ada jenis program pada periode ini. Tambahkan jenis program terlebih dahulu.
            </p>
         );
      }

      if (optionsJenisSeleksi.length === 0) {
         return (
            <p className="text-sm text-muted-foreground">
               Belum ada data jenis seleksi. Tambahkan melalui menu Referensi &gt; Jenis Seleksi terlebih dahulu.
            </p>
         );
      }

      const rows: Row[] = pasanganTersedia.map((item) => ({
         ...item,
         idJenisProgram: activeTab,
         position: selected.findIndex(
            (komposisi) =>
               komposisi.id_jenis_program_periode_pendaftaran === activeTab &&
               komposisi.id_jenis_seleksi === item.jenisSeleksi.value &&
               komposisi.id_komposisi_seleksi === item.value,
         ),
      }));

      return (
         <div className="space-y-2">
            <Tabs value={activeTab} onValueChange={setTabJenisProgram}>
               <TabsList className="h-auto flex-wrap">
                  {optionsJenisProgram.map((item) => (
                     <TabsTrigger key={item.value} value={item.value}>
                        {item.nama}
                        <Badge variant="secondary" className="tabular-nums">
                           {selected.filter((komposisi) => komposisi.id_jenis_program_periode_pendaftaran === item.value).length}
                        </Badge>
                     </TabsTrigger>
                  ))}
               </TabsList>
            </Tabs>
            <p className="text-sm text-muted-foreground">
               {rows.filter((row) => row.position !== -1).length} komposisi seleksi dicentang pada jenis program ini. Total {selected.length}{" "}
               komposisi seleksi akan disimpan. Komposisi seleksi yang sudah terdaftar tidak ditampilkan.
            </p>
            {rows.length > 0 ? (
               <div className="overflow-x-auto">
                  <DataTable
                     columns={columns}
                     data={rows}
                     total={rows.length}
                     usePagination={false}
                     groupBy={groupBy}
                     getRowId={(row) => `${row.idJenisProgram}:${row.jenisSeleksi.value}:${row.value}`}
                     rowClassName={(row) => (row.position !== -1 ? "bg-primary/5" : "")}
                  />
               </div>
            ) : (
               <p className="text-sm text-muted-foreground">Semua komposisi seleksi sudah terdaftar pada jenis program ini.</p>
            )}
         </div>
      );
   };

   return (
      <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_komposisi_seleksi_forms">
         <form
            id={KOMPOSISI_SELEKSI_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Tambah Komposisi Seleksi</FieldLegend>
                  <FieldDescription>
                     Pada tiap tab jenis program, centang komposisi seleksi pada kelompok jenis seleksinya. Centang dari semua tab
                     disimpan sekaligus.
                  </FieldDescription>
               </div>
               <form.AppField
                  name="komposisi_seleksi"
                  mode="array"
                  validators={{
                     onChange: ({ value }) => (value.length > 0 ? undefined : "Centang minimal satu komposisi seleksi."),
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
