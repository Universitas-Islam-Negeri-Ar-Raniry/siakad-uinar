import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { defaultValues } from "../../utils";

const statusFields = [
   { name: "aktif", label: "Aktif", keterangan: "Hilangkan centang untuk menonaktifkan pendaftar." },
   {
      name: "finalisasi_data",
      label: "Data sudah final",
      keterangan: "Centang jika data pendaftar sudah dikunci dan tidak dilengkapi lagi.",
   },
] as const;

export const StatusForms = withForm({
   defaultValues,
   props: {},
   render: function Render({ form }) {
      return (
         <FieldSet>
            <FieldLegend>Status Pendaftar</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  {statusFields.map((item) => (
                     <form.AppField key={item.name} name={item.name}>
                        {(field) => (
                           <div className="col-12 col-md-6 col-lg-4 mb-3">
                              <label
                                 htmlFor={field.name}
                                 className="flex h-full cursor-pointer items-start gap-3 rounded-lg border border-border p-3 transition-colors has-data-checked:border-primary has-data-checked:bg-primary/5 [&_[data-slot=checkbox-indicator]>svg]:stroke-3"
                              >
                                 <field.Checkbox
                                    groupClassName="m-0 mt-0.5 w-auto shrink-0"
                                    className="w-auto"
                                    checked={field.state.value === iya_tidak.IYA}
                                    onCheckedChange={(value) => field.handleChange(value ? iya_tidak.IYA : iya_tidak.TIDAK)}
                                 />
                                 <span className="space-y-1">
                                    <span className="block text-sm leading-none font-medium">{item.label}</span>
                                    <span className="block text-xs leading-snug text-muted-foreground">{item.keterangan}</span>
                                 </span>
                              </label>
                           </div>
                        )}
                     </form.AppField>
                  ))}
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
