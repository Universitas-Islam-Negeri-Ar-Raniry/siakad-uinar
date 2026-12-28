import { FieldSeparator } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues, type KodeNamaOption } from "../utils";
import { InformasiPeriodeForms } from "./section/informasi-periode-forms";
import { JadwalForms } from "./section/jadwal-forms";
import { JenisProgramForms } from "./section/jenis-program-forms";
import { KodePendaftarForms } from "./section/kode-pendaftar-forms";
import { OpsiPendaftaranForms } from "./section/opsi-pendaftaran-forms";

type Option = { value: string; label: string };

/** Susunan form periode pendaftaran; tiap bagian ada di folder `section`. */
export const DefaultForms = withForm({
   defaultValues,
   props: {
      optionsPeriode: [] as Option[],
      optionsGelombang: [] as Option[],
      optionsJalurPendaftaran: [] as Option[],
      optionsSistemKuliah: [] as Option[],
      optionsTingkatPend: [] as Option[],
      jenisProgram: [] as KodeNamaOption[],
   },
   render: function Render({ form, jenisProgram, ...optionsInformasi }) {
      return (
         <>
            <div id="data-periode" className="scroll-mt-20">
               <InformasiPeriodeForms form={form} {...optionsInformasi} />
            </div>
            <FieldSeparator className="my-6" />
            <JadwalForms form={form} />
            <FieldSeparator className="my-6" />
            <OpsiPendaftaranForms form={form} />
            <FieldSeparator className="my-6" />
            <KodePendaftarForms form={form} />
            <FieldSeparator className="my-6" />
            <div id="jenis-program" className="scroll-mt-20">
               <JenisProgramForms form={form} jenisProgram={jenisProgram} />
            </div>
         </>
      );
   },
});
