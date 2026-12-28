import { DataTable, type DataTableGroupBy } from "@/components/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defineColumns } from "@/lib/define-columns";
import { cn } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { komposisiSeleksiPendaftaranEndpoint, type KomposisiSeleksiPendaftaranRow } from "../../../utils";
import { komposisiSeleksiRefetchQuery } from "./use-komposisi-seleksi";
import {
   KOMPOSISI_SELEKSI_FORM_ID,
   useKomposisiSeleksiForm,
   type KodeNamaOptionItem,
   type KomposisiSeleksiFormProps,
} from "./use-komposisi-seleksi-form";

type FormValues = {
   /** Daftar lengkap komposisi yang dicentang untuk kelompok ini; yang dilepas akan dihapus saat disimpan. */
   id_komposisi_seleksi: string[];
};

const defaultValues: FormValues = {
   id_komposisi_seleksi: [],
};

type Row = KodeNamaOptionItem & { checked: boolean };

/**
 * Ubah satu kelompok komposisi seleksi: jenis program + jenis seleksi diambil dari baris yang diklik,
 * lalu semua komposisi seleksi ditampilkan sebagai daftar centang.
 */
export default function KomposisiSeleksiFormUbah({
   idPeriodePendaftaran: id,
   idKomposisiSeleksi,
   onSuccess,
   onPendingChange,
}: Readonly<KomposisiSeleksiFormProps & { idKomposisiSeleksi: string }>) {
   const { content: row, isLoading: isLoadingRow } = useGetQueryDetail<KomposisiSeleksiPendaftaranRow>({
      endpoint: komposisiSeleksiPendaftaranEndpoint,
      id: idKomposisiSeleksi,
   });

   const { isLoading: isLoadingOptions, optionsKomposisiSeleksi, getUsedKomposisiSeleksi } = useKomposisiSeleksiForm(id);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            id_komposisi_seleksi: value.id_komposisi_seleksi,
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: idKomposisiSeleksi,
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

   // Centang awal = komposisi yang sudah terdaftar pada kelompok baris ini. Diisi sekali per baris,
   // agar refetch di latar belakang tidak menimpa centang yang sedang diubah.
   const initializedFor = useRef("");
   useEffect(() => {
      if (isLoadingRow || isLoadingOptions || !row?.id || initializedFor.current === row.id) return;
      initializedFor.current = row.id;
      const terdaftar = getUsedKomposisiSeleksi(row.id_jenis_program_periode_pendaftaran, row.id_jenis_seleksi);
      form.reset({ id_komposisi_seleksi: [...terdaftar] }, { keepDefaultValues: true });
   }, [row, form, isLoadingRow, isLoadingOptions, getUsedKomposisiSeleksi]);

   const setChecked = useCallback(
      (ids: string[], checked: boolean) => {
         form.setFieldValue("id_komposisi_seleksi", (prev) => {
            const next = new Set(prev);
            for (const value of ids) {
               if (checked) next.add(value);
               else next.delete(value);
            }
            return [...next];
         });
      },
      [form],
   );

   const groupBy = useMemo<DataTableGroupBy<Row>>(
      () => ({
         getKey: () => "kelompok",
         renderHeader: (rows) => {
            const dicentang = rows.filter((item) => item.checked).length;
            const semua = rows.length > 0 && dicentang === rows.length;
            return (
               <div className="flex items-center gap-2">
                  <Checkbox
                     checked={semua ? true : dicentang > 0 ? "indeterminate" : false}
                     onCheckedChange={() =>
                        setChecked(
                           rows.map((item) => item.value),
                           !semua,
                        )
                     }
                     aria-label={`Centang semua komposisi untuk ${row?.jenis_seleksi?.nama ?? "jenis seleksi ini"}`}
                     className="data-[state=indeterminate]:bg-primary/60 data-[state=indeterminate]:text-primary-foreground"
                  />
                  <span className="font-semibold text-foreground">{row?.jenis_seleksi?.nama ?? "-"}</span>
                  {row?.jenis_seleksi?.kode && <span className="font-mono text-xs text-muted-foreground">{row.jenis_seleksi.kode}</span>}
                  <span className="text-xs text-muted-foreground">
                     ({dicentang} dari {rows.length} komposisi dicentang)
                  </span>
               </div>
            );
         },
      }),
      [setChecked, row],
   );

   const columns = useMemo(
      () =>
         defineColumns<Row>()([
            {
               id: "pakai",
               header: "pakai",
               cell: ({ row: item }) => (
                  <Checkbox
                     className="mx-auto"
                     checked={item.original.checked}
                     onCheckedChange={(checked) => setChecked([item.original.value], checked === true)}
                     aria-label={`Pakai ${item.original.label}`}
                  />
               ),
               meta: { className: "w-16 text-center" },
            },
            {
               id: "kode",
               header: "kode",
               cell: ({ row: item }) => (
                  <span className={cn("font-mono tabular-nums", !item.original.checked && "text-muted-foreground")}>
                     {item.original.kode}
                  </span>
               ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "komposisi_seleksi",
               header: "komposisi seleksi",
               cell: ({ row: item }) => (
                  <div className={cn("min-w-0 whitespace-normal font-medium", !item.original.checked && "text-muted-foreground")}>
                     {item.original.nama}
                  </div>
               ),
            },
         ]),
      [setChecked],
   );

   const komposisiUrut = useMemo(
      () => [...optionsKomposisiSeleksi].sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true })),
      [optionsKomposisiSeleksi],
   );

   return (
      <Skeleton loading={isLoadingRow || isLoadingOptions} name="pengaturan_periode_pendaftaran_detail_komposisi_seleksi_forms">
         <form
            id={KOMPOSISI_SELEKSI_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Ubah Komposisi Seleksi</FieldLegend>
                  <FieldDescription>
                     Jenis program <span className="font-medium text-foreground">{row?.jenis_program_periode_pendaftaran?.jenis_program?.nama ?? "-"}</span>.
                     Centang komposisi seleksi yang berlaku untuk jenis seleksi ini; komposisi yang dilepas akan dihapus saat disimpan.
                  </FieldDescription>
               </div>
               <form.AppField
                  name="id_komposisi_seleksi"
                  validators={{
                     onChange: ({ value }) =>
                        value.length > 0 ? undefined : "Centang minimal satu komposisi seleksi. Untuk menghapus semuanya, gunakan tombol hapus.",
                  }}
               >
                  {(field) => {
                     const selected = new Set(field.state.value);
                     const rows: Row[] = komposisiUrut.map((item) => ({ ...item, checked: selected.has(item.value) }));

                     return (
                        <>
                           <div className="overflow-x-auto">
                              <DataTable
                                 columns={columns}
                                 data={rows}
                                 total={rows.length}
                                 usePagination={false}
                                 groupBy={groupBy}
                                 getRowId={(item) => item.value}
                                 rowClassName={(item) => (item.checked ? "bg-primary/5" : "")}
                              />
                           </div>
                           {getFieldError(field) && <FieldError>{getFieldError(field)}</FieldError>}
                        </>
                     );
                  }}
               </form.AppField>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
