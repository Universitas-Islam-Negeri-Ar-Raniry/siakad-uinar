import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { mapAktivitasPrestasiToFormValues, type AktivitasPrestasiFormValues } from "@/lib/types/aktivitas_prestasi";
import { withForm } from "@/hooks/form";
import { defaultValues, type ContentDetail } from "../../../utils";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { formatTanggalID } from "@/lib/utils";

export const DaftarValidasi = withForm({
   defaultValues,
   props: {
      content: {} as ContentDetail,
   },
   render: function Render({ form, content }) {
      const columns = defineColumns<AktivitasPrestasiFormValues>()([
         {
            header: "nama aktivitas",
            accessorKey: "nama_aktivitas",
         },
         {
            header: "periode akademik",
            accessorKey: "periode.nama",
         },
         {
            header: "penyelenggara",
            accessorKey: "penyelenggara",
         },
         {
            header: "poin",
            accessorKey: "kelompok_aktivitas_mahasiswa.poin",
            meta: { className: "text-center" },
         },
         {
            header: "dokumen",
            cell: ({ row }) => {
               const { original } = row;
               return (
                  <Button variant="link" className="h-6 m-0 p-0" onClick={() => open(original?.link_dokumen_pendukung, "_blank")}>
                     {original?.nama_dokumen_pendukung}
                  </Button>
               );
            },
         },
         {
            header: "tanggal mulai",
            cell: ({ row }) => {
               const { original } = row;
               return formatTanggalID(original?.tanggal_mulai);
            },
         },
         {
            header: "valid",
            cell: ({ row }) => {
               return (
                  <form.AppField name={`aktivitas_prestasi[${row.index}].valid`}>
                     {(field) => (
                        <div className="flex justify-center items-center gap-0 h-6">
                           <field.Checkbox
                              checked={field.state.value === "VALID"}
                              onCheckedChange={(value) => {
                                 form.setFieldValue(`aktivitas_prestasi[${row.index}].valid`, value ? "VALID" : "TIDAK_VALID");
                              }}
                           />
                        </div>
                     )}
                  </form.AppField>
               );
            },
         },
         {
            header: "keterangan",
            cell: ({ row }) => {
               return (
                  <form.AppField name={`aktivitas_prestasi[${row.index}].keterangan`}>
                     {(field) => <field.Input placeholder="Keterangan" className="h-7" />}
                  </form.AppField>
               );
            },
         },
         {
            header: "skpi",
            cell: ({ row }) => {
               return (
                  <form.AppField name={`aktivitas_prestasi[${row.index}].tampil_di_skpi`}>
                     {(field) => (
                        <div className="flex justify-center items-center gap-0 h-6">
                           <field.Checkbox
                              checked={field.state.value === "IYA"}
                              onCheckedChange={(value) => {
                                 form.setFieldValue(`aktivitas_prestasi[${row.index}].tampil_di_skpi`, value ? "IYA" : "TIDAK");
                              }}
                           />
                        </div>
                     )}
                  </form.AppField>
               );
            },
         },
      ]);

      useEffect(() => {
         if (!content) return;

         form.reset(
            {
               ...defaultValues,
               aktivitas_prestasi:
                  content?.aktivitas_prestasi?.map((item) => {
                     return {
                        ...item,
                        ...mapAktivitasPrestasiToFormValues(item),
                     };
                  }) ?? [],
            },
            { keepDefaultValues: true },
         );
         return () => {};
      }, [content, form]);

      return (
         <form.Field name="aktivitas_prestasi" mode="array">
            {(field) => {
               const value = field.state.value ?? [];

               return <DataTable className="mt-4" showTotal={false} usePagination={false} data={value} columns={columns} />;
            }}
         </form.Field>
      );
   },
});
