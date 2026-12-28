import { withForm } from "@/hooks/form";
import { defaultValues, type ContentOptions } from "../../utils";
import { DokumenMou } from "./dokumen-mou";
import { InformasiMitra } from "./informasi-mitra";
import { KontakAlamat } from "./kontak-alamat";

export const DefaultForms = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions | undefined,
      selectedWilayah: [] as { value: string; label: string }[],
      linkFileMou: "" as string | undefined,
   },
   render: function Render({ form, contentOptions, selectedWilayah, linkFileMou }) {
      return (
         <>
            <InformasiMitra form={form} contentOptions={contentOptions} />
            <KontakAlamat form={form} selectedWilayah={selectedWilayah} />
            <DokumenMou form={form} linkFileMou={linkFileMou} />
         </>
      );
   },
});
