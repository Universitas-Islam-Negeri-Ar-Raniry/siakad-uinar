import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues, opsiPendaftaranFields } from "../../utils";

export const OpsiPendaftaranForms = withForm({
   defaultValues,
   props: {},
   render: function Render({ form }) {
      return (
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Opsi Pendaftaran</FieldLegend>
               <FieldDescription>Centang layanan yang dibuka pada periode ini.</FieldDescription>
            </div>
            <FieldGroup className="gap-3">
               <div className="row">
                  {opsiPendaftaranFields.map((item) => (
                     <form.AppField key={item.name} name={item.name}>
                        {(field) => (
                           <div className="col-12 col-md-6 col-lg-3 mb-3">
                              <label
                                 htmlFor={field.name}
                                 className="flex h-full cursor-pointer items-start gap-3 rounded-lg border border-border p-3 transition-colors has-data-checked:border-primary has-data-checked:bg-primary/5 [&_[data-slot=checkbox-indicator]>svg]:stroke-3"
                              >
                                 <field.Checkbox
                                    groupClassName="m-0 mt-0.5 w-auto shrink-0"
                                    className="w-auto"
                                    checked={field.state.value === "IYA"}
                                    onCheckedChange={(value) => field.handleChange(value ? "IYA" : "TIDAK")}
                                 />
                                 <span className="space-y-1">
                                    <span className="block text-sm leading-none font-medium">{item.label}</span>
                                    {item.keterangan && (
                                       <span className="block text-xs leading-snug text-muted-foreground">{item.keterangan}</span>
                                    )}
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
