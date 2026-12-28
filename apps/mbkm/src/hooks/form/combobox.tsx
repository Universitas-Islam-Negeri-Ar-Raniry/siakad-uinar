import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import {
   Combobox as ShadcnCombobox,
   ComboboxContent,
   ComboboxEmpty,
   ComboboxInput,
   ComboboxItem,
   ComboboxList,
   useComboboxAnchor,
   ComboboxChips,
   ComboboxValue,
   ComboboxChip,
   ComboboxChipsInput,
} from "@/components/ui/combobox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Spinner } from "@/components/ui/spinner";
import { useFieldContext } from "./context";
import type { Props } from "./types";

type OptionItem = { value: string; label: string };

const toOptionItem = ({ value, label }: OptionItem): OptionItem => ({ value, label });

export function Combobox({
   col,
   error,
   label,
   required,
   options,
   onSearch,
   isLoading = false,
   multiple = false,
   disabled = false,
   placeholder,
}: Props) {
   const field = useFieldContext<string>();
   const anchor = useComboboxAnchor();

   const fieldValue = field.state.value;

   // Menyimpan opsi yang pernah dimuat agar label pilihan tetap tampil
   // walaupun opsi tersebut sudah tidak ada lagi pada hasil pencarian terkini.
   const [knownOptions, setKnownOptions] = React.useState<OptionItem[]>([]);
   const [prevOptions, setPrevOptions] = React.useState(options);

   if (options !== prevOptions) {
      setPrevOptions(options);
      if (options?.length) {
         const labels = new Map(knownOptions.map((opt) => [opt.value, opt.label]));
         for (const opt of options) {
            labels.set(opt.value, opt.label);
         }
         setKnownOptions(Array.from(labels, ([value, label]) => ({ value, label })));
      }
   }

   const selectedValue = useMemo(() => {
      const findLabel = (value: string) => knownOptions.find((opt) => opt.value === value)?.label;

      if (multiple) {
         const selectedItems = Array.isArray(fieldValue) ? (fieldValue as OptionItem[]) : [];
         return selectedItems.map(
            (item) =>
               options?.find((opt) => opt.value === item.value) ?? {
                  value: item.value,
                  label: findLabel(item.value) ?? item.label ?? item.value,
               },
         );
      }

      const currentValue = Array.isArray(fieldValue) ? null : (fieldValue as unknown);
      if (currentValue == null || currentValue === "") {
         return null;
      }

      if (typeof currentValue === "object") {
         const item = currentValue as OptionItem;
         return options?.find((opt) => opt.value === item.value) ?? item;
      }

      const found = options?.find((opt) => opt.value === currentValue);
      if (found) {
         return found;
      }

      return { value: String(currentValue), label: findLabel(String(currentValue)) ?? String(currentValue) };
   }, [multiple, fieldValue, options, knownOptions]);

   const handleValueChange = (nextValue: unknown) => {
      if (multiple) {
         const nextItems = Array.isArray(nextValue) ? (nextValue as OptionItem[]) : [];
         field.handleChange(nextItems.map(toOptionItem) as never);
         return;
      }

      const nextItem = Array.isArray(nextValue) ? nextValue[0] : nextValue;
      const currentIsObject = Boolean(fieldValue && typeof fieldValue === "object" && !Array.isArray(fieldValue));

      if (currentIsObject) {
         field.handleChange((nextItem ? toOptionItem(nextItem) : { value: "", label: "" }) as never);
         return;
      }

      field.handleChange((nextItem ? String(nextItem.value) : "") as never);
   };

   return (
      <Field className={cn("col-12", `col-md-${col}`)} data-invalid={!!error}>
         <FieldContent>
            {label && (
               <FieldLabel>
                  {label}
                  {required && ` *`}
               </FieldLabel>
            )}

            <ShadcnCombobox
               multiple={multiple}
               items={options}
               // Saat pencarian dilakukan di server, hasilnya sudah tersaring;
               // filter bawaan akan menyembunyikan hasil yang cocok lewat kolom lain (mis. nama_singkat).
               filter={onSearch ? null : undefined}
               itemToStringValue={(item: OptionItem) => item.label}
               value={selectedValue as never}
               onInputValueChange={(value, eventDetails) => {
                  if (eventDetails?.reason === "item-press") return;
                  onSearch?.(value);
               }}
               onValueChange={(value) => handleValueChange(value)}
            >
               {multiple ? (
                  <>
                     <ComboboxChips ref={anchor} className="w-full" aria-invalid={!!error}>
                        <ComboboxValue>
                           {(values) => (
                              <React.Fragment>
                                 {values.map((value: { tooltip: string; value: string; label: string }) => (
                                    <ComboboxChip key={value.value}>
                                       {value?.tooltip ? (
                                          <Tooltip>
                                             <TooltipTrigger>{value.label}</TooltipTrigger>
                                             <TooltipContent>{value?.tooltip}</TooltipContent>
                                          </Tooltip>
                                       ) : (
                                          value.label
                                       )}
                                    </ComboboxChip>
                                 ))}
                                 <ComboboxChipsInput
                                    placeholder={`Cari ${label}`}
                                    onBlur={field.handleBlur}
                                    aria-invalid={!!error}
                                    disabled={disabled}
                                 />
                              </React.Fragment>
                           )}
                        </ComboboxValue>
                     </ComboboxChips>
                     <ComboboxContent anchor={anchor} aria-invalid={!!error} onBlur={field.handleBlur}>
                        <ComboboxEmpty>{isLoading ? <Spinner /> : `Tidak ada yang ditemukan.`}</ComboboxEmpty>
                        <ComboboxList>
                           {(item) => (
                              <ComboboxItem key={item.value} value={item}>
                                 {item?.tooltip ? (
                                    <Tooltip>
                                       <TooltipTrigger>{item.label}</TooltipTrigger>
                                       <TooltipContent>{item?.tooltip}</TooltipContent>
                                    </Tooltip>
                                 ) : (
                                    item.label
                                 )}
                              </ComboboxItem>
                           )}
                        </ComboboxList>
                     </ComboboxContent>
                  </>
               ) : (
                  <>
                     <ComboboxInput
                        placeholder={`Cari ${label || placeholder}`}
                        onBlur={field.handleBlur}
                        aria-invalid={!!error}
                        showClear
                        disabled={disabled}
                     />
                     <ComboboxContent aria-invalid={!!error} onBlur={field.handleBlur}>
                        <ComboboxEmpty>{isLoading ? <Spinner /> : `Tidak ada yang ditemukan.`}</ComboboxEmpty>
                        <ComboboxList>
                           {(item) => (
                              <ComboboxItem key={item.value} value={item}>
                                 {item?.tooltip ? (
                                    <Tooltip>
                                       <TooltipTrigger>{item.label}</TooltipTrigger>
                                       <TooltipContent>{item?.tooltip}</TooltipContent>
                                    </Tooltip>
                                 ) : (
                                    item.label
                                 )}
                              </ComboboxItem>
                           )}
                        </ComboboxList>
                     </ComboboxContent>
                  </>
               )}
            </ShadcnCombobox>
            {error && <FieldError>{error}</FieldError>}
         </FieldContent>
      </Field>
   );
}
