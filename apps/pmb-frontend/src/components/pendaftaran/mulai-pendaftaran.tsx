import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import FormAlert from "@/components/auth/form-alert";
import QueryError from "@/components/query-error";
import { usePeriode } from "@/lib/api/periode";
import { useSession } from "@/lib/auth-client";
import { getStatusPeriode } from "@/lib/domain/periode";
import { formatTanggal, formatTarif } from "@/lib/domain/format";
import { galatField, PortalError, pesanGalat, useFormOptions, useSimpan } from "@/lib/portal/api";
import BiodataForm from "./biodata-form";

/** Langkah pertama: pilih jenis program pada periode, lalu isi biodata untuk membuat pendaftaran. */
export default function MulaiPendaftaran({ idPeriode }: { idPeriode: string }) {
   const periode = usePeriode(idPeriode);
   const opsi = useFormOptions();
   const { data: session } = useSession();
   const navigate = useNavigate();
   const buat = useSimpan<Record<string, unknown>>("", "POST");
   const [program, setProgram] = useState("");
   const [errProgram, setErrProgram] = useState<string | null>(null);

   if (periode.isPending || opsi.isPending) return <Skeleton className="h-96 w-full rounded-2xl" />;
   if (periode.isError || opsi.isError) return <QueryError onRetry={() => (periode.refetch(), opsi.refetch())} />;

   const p = periode.data;
   if (!p || p.khusus_klaim || getStatusPeriode(p) !== "buka") {
      return (
         <div className="space-y-3">
            <FormAlert message="Periode pendaftaran ini tidak ditemukan atau sedang tidak dibuka." />
            <Link to="/jalur-seleksi" className="text-sm font-medium text-primary hover:underline">
               Lihat jalur yang dibuka
            </Link>
         </div>
      );
   }

   const programTerpilih = program || (p.program.length === 1 ? p.program[0].id : "");

   const kepala = (
      <FieldSet className="gap-3 rounded-2xl border p-4 sm:p-5" data-invalid={errProgram ? true : undefined}>
         <FieldLegend className="mb-0 px-1">
            Jenis program
            <span className="text-destructive" aria-hidden>
               {" "}
               *
            </span>
         </FieldLegend>
         <RadioGroup
            value={programTerpilih}
            onValueChange={(v) => {
               setProgram(v);
               setErrProgram(null);
            }}
            aria-invalid={errProgram ? true : undefined}
            className="grid gap-2 sm:grid-cols-2"
         >
            {p.program.map((g) => (
               <FieldLabel key={g.id} htmlFor={`program-${g.id}`} className="has-data-checked:border-primary has-data-checked:bg-primary/5">
                  <Field orientation="horizontal">
                     <RadioGroupItem id={`program-${g.id}`} value={g.id} aria-invalid={errProgram ? true : undefined} />
                     <FieldContent>
                        <FieldTitle>{g.jenis_program}</FieldTitle>
                        <FieldDescription>
                           {g.prodi.length} program studi · Formulir {formatTarif(g.tarif_formulir)}
                        </FieldDescription>
                     </FieldContent>
                  </Field>
               </FieldLabel>
            ))}
         </RadioGroup>
         <FieldError>{errProgram}</FieldError>
      </FieldSet>
   );

   const errors = galatField(buat.error);

   return (
      <div className="space-y-6">
         <div className="rounded-2xl bg-muted/50 p-4 text-sm">
            <p className="font-semibold">
               {p.jalur.nama} · {p.gelombang}
            </p>
            <p className="text-muted-foreground">
               {p.jenjang} · {p.sistem_kuliah} · Dibuka sampai {formatTanggal(p.tanggal_berakhir)}
            </p>
         </div>
         <BiodataForm
            opsi={opsi.data}
            emailAwal={session?.user.email}
            errors={errors}
            pesan={buat.isError ? pesanGalat(buat.error) : null}
            menyimpan={buat.isPending}
            labelSimpan="Simpan dan lanjutkan"
            kepala={kepala}
            onSubmit={(payload) => {
               if (!programTerpilih) return setErrProgram("Wajib dipilih.");
               setErrProgram(null);
               buat.mutate(
                  { ...payload, id_periode_pendaftaran: p.id, id_jenis_program_periode_pendaftaran: programTerpilih },
                  {
                     onSuccess: (data) => navigate(`/daftar/${(data as { id: string }).id}`, { replace: true }),
                     onError: (err) => {
                        // Sudah punya pendaftaran di periode ini: langsung buka.
                        const ada = err instanceof PortalError && err.status === 409 ? (err.data as { id?: string } | undefined)?.id : undefined;
                        if (ada) navigate(`/daftar/${ada}`, { replace: true });
                     },
                  },
               );
            }}
         />
      </div>
   );
}
