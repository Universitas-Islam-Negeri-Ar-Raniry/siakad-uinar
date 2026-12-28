import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";

export const InformasiForms = withForm({
   render: function Render({ form }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Informasi Program Studi</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="informasi_program_studi.deskripsi">
                     {(field) => <field.TinymceEditor col="6" label="Deskripsi" />}
                  </form.AppField>
                  <form.AppField name="informasi_program_studi.visi">
                     {(field) => <field.TinymceEditor col="6" label="Visi" />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="informasi_program_studi.misi">
                     {(field) => <field.TinymceEditor col="6" label="Misi" />}
                  </form.AppField>
                  <form.AppField name="informasi_program_studi.kompetensi">
                     {(field) => <field.TinymceEditor col="6" label="Kompetensi" />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="informasi_program_studi.capaian">
                     {(field) => <field.TinymceEditor col="6" label="Capaian Pembelajaran" />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
