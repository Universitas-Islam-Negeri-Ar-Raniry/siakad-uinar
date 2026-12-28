import { FieldSeparator } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues, type OptionItem } from "../utils";
import { AlamatForms } from "./section/alamat-forms";
import { DataPribadiForms } from "./section/data-pribadi-forms";
import { DataTambahanForms } from "./section/data-tambahan-forms";
import { IdentitasForms } from "./section/identitas-forms";
import { KontakForms } from "./section/kontak-forms";
import { StatusForms } from "./section/status-forms";

/** Biodata pendaftar, dipakai bersama form tambah dan ubah; tiap bagian ada di folder `section`. */
export const DefaultForms = withForm({
   defaultValues,
   props: {
      autoFocus: false as boolean,
      optionsAgama: [] as OptionItem[],
      optionsNegara: [] as OptionItem[],
      optionsJenisTinggal: [] as OptionItem[],
      optionsAlatTransportasi: [] as OptionItem[],
      optionsSuku: [] as OptionItem[],
      optionsJasAlmamater: [] as OptionItem[],
      optionsKebutuhanKhusus: [] as OptionItem[],
      optionsWilayah: [] as OptionItem[],
      isLoadingWilayah: false as boolean,
      onSearchWilayah: (() => undefined) as (value: string) => void,
   },
   render: function Render({
      form,
      autoFocus,
      optionsAgama,
      optionsNegara,
      optionsJenisTinggal,
      optionsAlatTransportasi,
      optionsSuku,
      optionsJasAlmamater,
      optionsKebutuhanKhusus,
      optionsWilayah,
      isLoadingWilayah,
      onSearchWilayah,
   }) {
      return (
         <>
            <DataPribadiForms form={form} autoFocus={autoFocus} optionsAgama={optionsAgama} />
            <FieldSeparator className="my-6" />
            <IdentitasForms form={form} optionsNegara={optionsNegara} />
            <FieldSeparator className="my-6" />
            <AlamatForms
               form={form}
               optionsWilayah={optionsWilayah}
               isLoadingWilayah={isLoadingWilayah}
               onSearchWilayah={onSearchWilayah}
               optionsJenisTinggal={optionsJenisTinggal}
               optionsAlatTransportasi={optionsAlatTransportasi}
            />
            <FieldSeparator className="my-6" />
            <KontakForms form={form} />
            <FieldSeparator className="my-6" />
            <DataTambahanForms
               form={form}
               optionsSuku={optionsSuku}
               optionsJasAlmamater={optionsJasAlmamater}
               optionsKebutuhanKhusus={optionsKebutuhanKhusus}
            />
            <FieldSeparator className="my-6" />
            <StatusForms form={form} />
         </>
      );
   },
});
