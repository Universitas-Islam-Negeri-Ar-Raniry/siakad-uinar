import { withForm } from "@/hooks/form";
import { appFormsValues, type ContentOptions } from "../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { lazy } from "react";
import { BoneSuspense } from "boneyard-js/react";

const AyahForms = lazy(() =>
   import("./ayah-forms").then((module) => ({
      default: module.AyahForms,
   })),
);
const IbuForms = lazy(() =>
   import("./ibu-forms").then((module) => ({
      default: module.IbuForms,
   })),
);
const WaliForms = lazy(() =>
   import("./wali-forms").then((module) => ({
      default: module.WaliForms,
   })),
);

export const OrtuForms = withForm({
   defaultValues: appFormsValues,
   props: {
      contentOptions: {} as ContentOptions,
   },
   render: function Render({ form, contentOptions }) {
      return (
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <div className="row">
                  <div className="col-12 col-md-4">
                     <BoneSuspense name="portal_mahasiswa_forms_ortu_ayah_forms">
                        <AyahForms form={form} contentOptions={contentOptions} />
                     </BoneSuspense>
                  </div>
                  <div className="col-12 col-md-4">
                     <BoneSuspense name="portal_mahasiswa_forms_ortu_ibu_forms">
                        <IbuForms form={form} contentOptions={contentOptions} />
                     </BoneSuspense>
                  </div>
                  <div className="col-12 col-md-4">
                     <BoneSuspense name="portal_mahasiswa_forms_ortu_wali_forms">
                        <WaliForms form={form} contentOptions={contentOptions} />
                     </BoneSuspense>
                  </div>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
