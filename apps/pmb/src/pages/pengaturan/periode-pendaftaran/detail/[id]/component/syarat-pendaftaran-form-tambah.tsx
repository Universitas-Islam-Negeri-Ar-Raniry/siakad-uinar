import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defineColumns } from "@/lib/define-columns";
import { iya_tidak, type IyaTidak } from "@/lib/types/iya_tidak";
import { cn } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Search } from "lucide-react";
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { syaratPendaftaranEndpoint } from "../../../utils";
import { syaratPendaftaranRefetchQuery } from "./use-syarat-pendaftaran";
import {
   SYARAT_PENDAFTARAN_FORM_ID,
   useSyaratPendaftaranForm,
   type SyaratPendaftaranFormProps,
   type SyaratSeleksiOptionItem,
} from "./use-syarat-pendaftaran-form";

type SyaratPendaftaranItem = {
   id_jenis_syarat_seleksi: string;
   id_syarat_seleksi: string;
   wajib: IyaTidak;
};

type FormValues = {
   /** Syarat yang dicentang dari semua tab jenis syarat; disimpan sekaligus. */
   syarat_pendaftaran: SyaratPendaftaranItem[];
};

const defaultValues: FormValues = {
   syarat_pendaftaran: [],
};

/** Baris tabel: syarat yang bisa dipilih pada jenis syarat tab aktif beserta posisinya di `syarat_pendaftaran` (-1 bila tidak dicentang). */
type Row = SyaratSeleksiOptionItem & { idJenisSyarat: string; position: number };

/** Sel kosong untuk syarat yang tidak dicentang. */
const Kosong = () => <span className="text-muted-foreground">-</span>;

/** Tambah beberapa syarat pendaftaran sekaligus, dikelompokkan per jenis syarat (tab); status wajib diisi per syarat. */
export default function SyaratPendaftaranFormTambah({
   idPeriodePendaftaran: id,
   onSuccess,
   onPendingChange,
}: Readonly<SyaratPendaftaranFormProps>) {
   const { isLoading, optionsJenisSyarat, getOptionsSyaratSeleksi } = useSyaratPendaftaranForm(id);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            syarat_pendaftaran: value.syarat_pendaftaran,
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: syaratPendaftaranEndpoint,
      refetchQuery: syaratPendaftaranRefetchQuery,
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

   const [tabJenisSyarat, setTabJenisSyarat] = useState("");
   const activeTab = optionsJenisSyarat.some((item) => item.value === tabJenisSyarat)
      ? tabJenisSyarat
      : (optionsJenisSyarat[0]?.value ?? "");

   const optionsSyaratSeleksi = useMemo(() => (activeTab ? getOptionsSyaratSeleksi(activeTab) : []), [getOptionsSyaratSeleksi, activeTab]);

   // Pencarian lokal pada kode/nama syarat; syarat yang dicentang tetap tersimpan walau tersembunyi oleh filter.
   const [search, setSearch] = useState("");
   const keyword = useDeferredValue(search.trim().toLowerCase());

   const togglePakai = useCallback(
      (row: Row, checked: boolean) => {
         if (checked && row.position === -1) {
            form.pushFieldValue("syarat_pendaftaran", {
               id_jenis_syarat_seleksi: row.idJenisSyarat,
               id_syarat_seleksi: row.value,
               wajib: iya_tidak.IYA,
            });
         } else if (!checked && row.position !== -1) {
            void form.removeFieldValue("syarat_pendaftaran", row.position);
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
               id: "syarat_seleksi",
               header: "syarat seleksi",
               cell: ({ row }) => {
                  const { position, nama } = row.original;
                  const text = <div className={cn("font-medium", position === -1 && "text-muted-foreground")}>{nama}</div>;

                  if (position === -1) return <div className="min-w-0 whitespace-normal">{text}</div>;

                  return (
                     // Field ini hanya menampung error server per syarat (mis. sudah terdaftar).
                     <form.Field name={`syarat_pendaftaran[${position}].id_syarat_seleksi`}>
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
               id: "wajib",
               header: "wajib",
               cell: ({ row }) => {
                  const { position, label } = row.original;
                  if (position === -1) return <Kosong />;

                  return (
                     <form.Field name={`syarat_pendaftaran[${position}].wajib`}>
                        {(field) => (
                           <Checkbox
                              className="mx-auto"
                              checked={field.state.value === iya_tidak.IYA}
                              onCheckedChange={(checked) => field.handleChange(checked === true ? iya_tidak.IYA : iya_tidak.TIDAK)}
                              aria-label={`Wajib ${label}`}
                           />
                        )}
                     </form.Field>
                  );
               },
               meta: { className: "w-24 text-center" },
            },
         ]),
      [form, togglePakai],
   );

   return (
      <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_syarat_pendaftaran_forms">
         <form
            id={SYARAT_PENDAFTARAN_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Tambah Syarat Pendaftaran</FieldLegend>
                  <FieldDescription>
                     Pada tiap tab jenis syarat, centang syarat seleksi yang berlaku lalu tentukan apakah wajib. Centang dari semua tab
                     disimpan sekaligus.
                  </FieldDescription>
               </div>
               <form.AppField
                  name="syarat_pendaftaran"
                  mode="array"
                  validators={{
                     onChange: ({ value }) => (value.length > 0 ? undefined : "Centang minimal satu syarat seleksi."),
                  }}
               >
                  {(arrayField) => {
                     if (optionsJenisSyarat.length === 0) {
                        return (
                           <p className="text-sm text-muted-foreground">
                              Belum ada data jenis syarat. Tambahkan melalui menu referensi terlebih dahulu.
                           </p>
                        );
                     }

                     const selected = arrayField.state.value;
                     const rows: Row[] = optionsSyaratSeleksi
                        .filter((item) => !keyword || item.label.toLowerCase().includes(keyword))
                        .map((item) => ({
                           ...item,
                           idJenisSyarat: activeTab,
                           position: selected.findIndex(
                              (syarat) => syarat.id_jenis_syarat_seleksi === activeTab && syarat.id_syarat_seleksi === item.value,
                           ),
                        }));
                     const jumlahDicentangTab = selected.filter((item) => item.id_jenis_syarat_seleksi === activeTab).length;

                     return (
                        <div className="space-y-2">
                           <Tabs value={activeTab} onValueChange={setTabJenisSyarat}>
                              <TabsList className="h-auto flex-wrap">
                                 {optionsJenisSyarat.map((item) => (
                                    <TabsTrigger key={item.value} value={item.value}>
                                       {item.nama}
                                       <Badge variant="secondary" className="tabular-nums">
                                          {selected.filter((syarat) => syarat.id_jenis_syarat_seleksi === item.value).length}
                                       </Badge>
                                    </TabsTrigger>
                                 ))}
                              </TabsList>
                           </Tabs>
                           <InputGroup className="md:max-w-sm">
                              <InputGroupAddon>
                                 <Search aria-hidden="true" />
                              </InputGroupAddon>
                              <InputGroupInput
                                 type="search"
                                 placeholder="Cari kode atau nama syarat seleksi"
                                 aria-label="Cari syarat seleksi"
                                 value={search}
                                 onChange={(e) => setSearch(e.target.value)}
                                 // Enter di dalam <form> akan men-submit form; di sini cukup menyaring.
                                 onKeyDown={(e) => {
                                    if (e.key === "Enter") e.preventDefault();
                                 }}
                              />
                           </InputGroup>
                           <p className="text-sm text-muted-foreground">
                              {jumlahDicentangTab} dari {optionsSyaratSeleksi.length} syarat seleksi dicentang pada jenis syarat ini
                              {keyword ? `, ${rows.length} sesuai pencarian` : ""}. Total {selected.length} syarat akan disimpan. Syarat
                              yang sudah terdaftar pada jenis syarat ini tidak ditampilkan.
                           </p>
                           <div className="overflow-x-auto">
                              <DataTable
                                 columns={columns}
                                 data={rows}
                                 total={rows.length}
                                 usePagination={false}
                                 getRowId={(row) => `${row.idJenisSyarat}:${row.value}`}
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
