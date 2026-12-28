import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues, type FormOptions, type FormValues } from "../../utils";
import { useStore } from "@tanstack/react-store";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { Separator } from "@/components/ui/separator";
import { joinNullable } from "@/lib/utils";

type FakultasGroup = {
   id_fakultas: string;
   nama_fakultas: string;
   program_studi: { id: string; nama: string; jenjang: string }[];
};

type FakultasRange = { start: number; end: number };

export const SebaranProdiForms = withForm({
   defaultValues: defaultValues as FormValues,
   props: {
      contentOptions: {} as FormOptions,
   },
   render: function Render({ form, contentOptions }) {
       const items = useStore(form.store, (state) => state.values?.sebaran_prodi?.items ?? []);
       const itemsRef = useRef(items);

       useEffect(() => {
          itemsRef.current = items;
       });

      const daftarProgramStudi = contentOptions.program_studi;

      const { grouped, fakultasRanges, totalItem } = useMemo(() => {
         const grouped = Object.values(
            daftarProgramStudi.reduce(
               (acc, item) => {
                  if (!acc[item.id_fakultas]) {
                     acc[item.id_fakultas] = {
                        id_fakultas: item.id_fakultas,
                        nama_fakultas: item.fakultas.nama,
                        program_studi: [],
                     };
                  }

                  acc[item.id_fakultas].program_studi.push({
                     id: item.id,
                     nama: item.nama,
                     jenjang: item.tingkat_pend.jenjang,
                  });

                  return acc;
               },
               {} as Record<string, FakultasGroup>,
            ),
         );

         let globalIdx = 0;
         const ranges: FakultasRange[] = grouped.map((f) => {
            const start = globalIdx;
            globalIdx += f.program_studi.length;

            return { start, end: globalIdx - 1 };
         });

         const totalItem = grouped.reduce((sum, f) => sum + f.program_studi.length, 0);

         return { grouped, fakultasRanges: ranges, totalItem };
      }, [daftarProgramStudi]);

      const initializedRef = useRef(false);

      useEffect(() => {
         if (totalItem === 0) return;
         if (initializedRef.current) return;
         initializedRef.current = true;

         const currentItems = itemsRef.current;
         if (currentItems.length === 0) {
            form.setFieldValue(
               "sebaran_prodi.items",
               grouped.flatMap((f) => f.program_studi.map(() => ({ id_fakultas: false, id_prodi: null }))),
            );
         } else if (currentItems.length !== totalItem) {
            const newItems = currentItems.slice(0, totalItem);
            while (newItems.length < totalItem) {
               newItems.push({ id_fakultas: false, id_prodi: null });
            }
            form.setFieldValue("sebaran_prodi.items", newItems);
         }
      }, [totalItem, form, grouped]);

      const handleCheckAll = useCallback(
         (checked: boolean) => {
            const currentItems = itemsRef.current;
            form.setFieldValue("sebaran_prodi.checkall", checked);

            if (checked) {
               const prodiIds = grouped.flatMap((f) => f.program_studi.map((p) => p.id));
               form.setFieldValue(
                  "sebaran_prodi.items",
                  currentItems.map((item, i) => ({ ...item, id_prodi: prodiIds[i], id_fakultas: true })),
               );
            } else {
               form.setFieldValue(
                  "sebaran_prodi.items",
                  currentItems.map(() => ({ id_fakultas: false, id_prodi: null })),
               );
            }
         },
         [form, grouped],
      );

      const handleFakultasChange = useCallback(
         (range: FakultasRange, checked: boolean, fakultas: FakultasGroup) => {
            const currentItems = itemsRef.current;
            const newItems = [...currentItems];
            const prodiIds = fakultas.program_studi.map((p) => p.id);

            for (let i = range.start; i <= range.end; i++) {
               newItems[i] = {
                  id_fakultas: checked,
                  id_prodi: checked ? prodiIds[i - range.start] : null,
               };
            }

            form.setFieldValue("sebaran_prodi.items", newItems);
         },
         [form],
      );

      const handleProdiChange = useCallback(
         (index: number, range: FakultasRange, checked: boolean, prodiId: string) => {
            const currentItems = itemsRef.current;
            const newItems = [...currentItems];

            newItems[index] = { ...newItems[index], id_prodi: checked ? prodiId : null };

            const allInRangeChecked = newItems.slice(range.start, range.end + 1).every((item) => item.id_prodi != null);

            for (let i = range.start; i <= range.end; i++) {
               newItems[i] = { ...newItems[i], id_fakultas: allInRangeChecked };
            }

            form.setFieldValue("sebaran_prodi.items", newItems);
         },
         [form],
      );

      const allChecked = items.length > 0 && items.every((item) => item.id_prodi != null);

      const isFakultasChecked = (range: FakultasRange) =>
         items.length > 0 && items.slice(range.start, range.end + 1).every((item) => item.id_prodi != null);

      return (
         <FieldSet>
            <FieldGroup className="gap-1">
               <form.AppField name="sebaran_prodi.checkall">
                  {(field) => (
                     <field.Checkbox
                        checked={allChecked}
                        onCheckedChange={handleCheckAll}
                        description="UIN Ar-Raniry Banda Aceh"
                        className="justify-start!"
                     />
                  )}
               </form.AppField>

               <div className="ml-6 space-y-2">
                  {grouped.map((fakultas, index) => {
                     const range = fakultasRanges[index];

                     return (
                        <div key={fakultas.id_fakultas} className={index !== 0 ? "mt-4" : ""}>
                           <form.AppField name={`sebaran_prodi.items[${range.start}].id_fakultas`}>
                              {(field) => (
                                 <field.Checkbox
                                    checked={isFakultasChecked(range)}
                                    onCheckedChange={(checked) => handleFakultasChange(range, checked, fakultas)}
                                    description={fakultas.nama_fakultas}
                                    className="justify-start!"
                                 />
                              )}
                           </form.AppField>

                           <div className="ml-6 mt-1 grid grid-cols-2 gap-x-10 gap-y-1">
                              {fakultas.program_studi.map((prodi, idx) => {
                                 const globalIdx = range.start + idx;

                                 return (
                                    <form.AppField key={prodi.id} name={`sebaran_prodi.items[${globalIdx}].id_prodi`}>
                                       {(field) => (
                                          <field.Checkbox
                                             checked={items[globalIdx]?.id_prodi != null}
                                             onCheckedChange={(checked) => handleProdiChange(globalIdx, range, checked, prodi.id)}
                                             className="justify-start!"
                                             description={joinNullable(prodi.jenjang, prodi.nama)}
                                          />
                                       )}
                                    </form.AppField>
                                 );
                              })}
                           </div>
                           <Separator className="mt-2" />
                        </div>
                     );
                  })}
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
