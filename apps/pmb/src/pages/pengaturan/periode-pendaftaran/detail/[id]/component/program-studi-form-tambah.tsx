import { DataTable } from "@/components/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Badge } from "@/components/ui/badge";
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { defineColumns } from "@/lib/define-columns";
import { cn } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Search } from "lucide-react";
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { programStudiEndpoint } from "../../../utils";
import { programStudiRefetchQuery } from "./use-program-studi";
import {
   integerMin,
   PROGRAM_STUDI_FORM_ID,
   useProgramStudiForm,
   type ProgramStudiOptionItem,
   type ProgramStudiFormProps,
} from "./use-program-studi-form";

type ProgramStudiItem = {
   id_jenis_program_periode_pendaftaran: string;
   id_program_studi: string;
   prefix_nim: string;
   jumlah_urut_nim: string;
   kuota: string;
};

type FormValues = {
   /** Prodi yang dicentang dari semua tab jenis program; disimpan sekaligus. */
   program_studi: ProgramStudiItem[];
};

const defaultValues: FormValues = {
   program_studi: [],
};

/** Baris tabel: prodi yang bisa dipilih pada jenis program tab aktif beserta posisinya di `program_studi` (-1 bila tidak dicentang). */
type Row = ProgramStudiOptionItem & { idJenisProgram: string; position: number };

/** Sel kosong untuk prodi yang tidak dicentang. */
const Kosong = () => <span className="text-muted-foreground">-</span>;

/** Tambah beberapa program studi sekaligus, dikelompokkan per jenis program (tab); format NIM & kuota diisi per prodi. */
export default function ProgramStudiFormTambah({ idPeriodePendaftaran: id, onSuccess, onPendingChange }: Readonly<ProgramStudiFormProps>) {
   const { isLoading, optionsJenisProgram, getOptionsProgramStudi, generatePrefixNim } = useProgramStudiForm(id);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            program_studi: value.program_studi.map((item) => ({
               id_jenis_program_periode_pendaftaran: item.id_jenis_program_periode_pendaftaran,
               id_program_studi: item.id_program_studi,
               kuota: item.kuota === "" ? null : Number(item.kuota),
               prefix_nim: Number(item.prefix_nim),
               jumlah_urut_nim: Number(item.jumlah_urut_nim),
            })),
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: programStudiEndpoint,
      refetchQuery: programStudiRefetchQuery,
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

   const optionsProgramStudi = useMemo(() => (activeTab ? getOptionsProgramStudi(activeTab) : []), [getOptionsProgramStudi, activeTab]);

   // Pencarian lokal pada kode/nama prodi; prodi yang dicentang tetap tersimpan walau tersembunyi oleh filter.
   const [search, setSearch] = useState("");
   const keyword = useDeferredValue(search.trim().toLowerCase());

   const togglePakai = useCallback(
      (row: Row, checked: boolean) => {
         if (checked && row.position === -1) {
            form.pushFieldValue("program_studi", {
               id_jenis_program_periode_pendaftaran: row.idJenisProgram,
               id_program_studi: row.value,
               prefix_nim: generatePrefixNim(row.value),
               jumlah_urut_nim: "",
               kuota: "",
            });
         } else if (!checked && row.position !== -1) {
            void form.removeFieldValue("program_studi", row.position);
         }
      },
      [form, generatePrefixNim],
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
               id: "program_studi",
               header: "program studi",
               cell: ({ row }) => {
                  const { position, nama, jenjang } = row.original;
                  const text = (
                     <div className={cn("font-medium", position === -1 && "text-muted-foreground")}>
                        {jenjang ? `${jenjang} - ${nama}` : nama}
                     </div>
                  );

                  if (position === -1) return <div className="min-w-0 whitespace-normal">{text}</div>;

                  return (
                     // Field ini hanya menampung error server per prodi (mis. sudah terdaftar).
                     <form.Field name={`program_studi[${position}].id_program_studi`}>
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
               id: "prefix_nim",
               header: "prefix nim *",
               cell: ({ row }) => {
                  const { position } = row.original;
                  if (position === -1) return <Kosong />;

                  return (
                     <form.AppField
                        name={`program_studi[${position}].prefix_nim`}
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)) ?? integerMin(0)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="12" type="number" placeholder="0" error={getFieldError(field)} />}
                     </form.AppField>
                  );
               },
               meta: { className: "w-44 text-center" },
            },
            {
               id: "jumlah_urut_nim",
               header: "jumlah urut nim *",
               cell: ({ row }) => {
                  const { position } = row.original;
                  if (position === -1) return <Kosong />;

                  return (
                     <form.AppField
                        name={`program_studi[${position}].jumlah_urut_nim`}
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)) ?? integerMin(1)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Input
                              col="12"
                              type="number"
                              placeholder="0"
                              tooltip="Jumlah digit nomor urut di belakang prefix NIM."
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  );
               },
               meta: { className: "w-44 text-center" },
            },
            {
               id: "kuota",
               header: "kuota",
               cell: ({ row }) => {
                  const { position } = row.original;
                  if (position === -1) return <Kosong />;

                  return (
                     <form.AppField
                        name={`program_studi[${position}].kuota`}
                        validators={{
                           onChange: ({ value }) => integerMin(0)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="12" type="number" placeholder="Tanpa batas" error={getFieldError(field)} />}
                     </form.AppField>
                  );
               },
               meta: { className: "w-44 text-center" },
            },
         ]),
      [form, togglePakai],
   );

   return (
      <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_program_studi_forms">
         <form
            id={PROGRAM_STUDI_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Tambah Program Studi</FieldLegend>
                  <FieldDescription>
                     Pada tiap tab jenis program, centang program studi yang dibuka beserta format NIM dan kuotanya. Centang dari semua tab
                     disimpan sekaligus. Kolom bertanda * wajib diisi.
                  </FieldDescription>
               </div>
               <form.AppField
                  name="program_studi"
                  mode="array"
                  validators={{
                     onChange: ({ value }) => (value.length > 0 ? undefined : "Centang minimal satu program studi."),
                  }}
               >
                  {(arrayField) => {
                     if (optionsJenisProgram.length === 0) {
                        return (
                           <p className="text-sm text-muted-foreground">
                              Belum ada jenis program pada periode ini. Tambahkan jenis program terlebih dahulu.
                           </p>
                        );
                     }

                     const selected = arrayField.state.value;
                     const rows: Row[] = optionsProgramStudi
                        .filter((item) => !keyword || item.label.toLowerCase().includes(keyword))
                        .map((item) => ({
                           ...item,
                           idJenisProgram: activeTab,
                           position: selected.findIndex(
                              (program) =>
                                 program.id_jenis_program_periode_pendaftaran === activeTab && program.id_program_studi === item.value,
                           ),
                        }));
                     const jumlahDicentangTab = selected.filter((item) => item.id_jenis_program_periode_pendaftaran === activeTab).length;

                     return (
                        <div className="space-y-2">
                           <Tabs value={activeTab} onValueChange={setTabJenisProgram}>
                              <TabsList className="h-auto flex-wrap">
                                 {optionsJenisProgram.map((item) => (
                                    <TabsTrigger key={item.value} value={item.value}>
                                       {item.nama}
                                       <Badge variant="secondary" className="tabular-nums">
                                          {selected.filter((program) => program.id_jenis_program_periode_pendaftaran === item.value).length}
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
                                 placeholder="Cari kode atau nama program studi"
                                 aria-label="Cari program studi"
                                 value={search}
                                 onChange={(e) => setSearch(e.target.value)}
                                 // Enter di dalam <form> akan men-submit form; di sini cukup menyaring.
                                 onKeyDown={(e) => {
                                    if (e.key === "Enter") e.preventDefault();
                                 }}
                              />
                           </InputGroup>
                           <p className="text-sm text-muted-foreground">
                              {jumlahDicentangTab} dari {optionsProgramStudi.length} program studi dicentang pada jenis program ini
                              {keyword ? `, ${rows.length} sesuai pencarian` : ""}. Total {selected.length} program studi akan disimpan.
                              Program studi yang sudah terdaftar pada jenis program ini tidak ditampilkan.
                           </p>
                           <div className="overflow-x-auto">
                              <DataTable
                                 columns={columns}
                                 data={rows}
                                 total={rows.length}
                                 usePagination={false}
                                 getRowId={(row) => `${row.idJenisProgram}:${row.value}`}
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
