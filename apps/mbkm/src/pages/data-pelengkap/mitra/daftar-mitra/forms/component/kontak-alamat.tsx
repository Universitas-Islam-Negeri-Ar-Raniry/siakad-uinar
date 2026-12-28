import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQuery } from "@/hooks/use-get-query";
import { useSelectOptions } from "@/lib/utils";
import { useDeferredValue, useState } from "react";
import { defaultValues, endpoint, type WilayahOption } from "../../utils";

export const KontakAlamat = withForm({
   defaultValues,
   props: {
      selectedWilayah: [] as { value: string; label: string }[],
   },
   render: function Render({ form, selectedWilayah }) {
      const [search, setSearch] = useState<string>("");
      const deferredSearch = useDeferredValue(search);

      const { results, isLoading } = useGetQuery<WilayahOption>({
         endpoint: `${endpoint}/cari-wilayah`,
         params: deferredSearch ? { search: deferredSearch } : {},
         usePagination: false,
         enabled: Boolean(deferredSearch),
      });

      const optionsWilayah = [...useSelectOptions(results ?? [], "id", "nama"), ...selectedWilayah];

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Kontak dan Alamat</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="telepon">
                     {(field) => <field.Input label="Telepon" col="3" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="email">
                     {(field) => <field.Input type="email" label="Email" col="3" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="website">
                     {(field) => <field.Input label="Website" col="3" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="id_wilayah">
                     {(field) => (
                        <field.Combobox
                           label="Wilayah"
                           col="3"
                           error={getFieldError(field)}
                           options={optionsWilayah}
                           onSearch={setSearch}
                           isLoading={isLoading}
                        />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="alamat">
                     {(field) => <field.TextArea label="Alamat" col="12" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
