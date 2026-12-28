import CardTable from "@/components/card-table";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { defineColumns } from "@/lib/define-columns";
import { BoneSuspense } from "boneyard-js/react";
import { TriangleAlert } from "lucide-react";
import { lazy, useMemo, useState } from "react";
import { labelPeriode } from "../../pengaturan/syarat-seleksi/utils";
import { opsiJenisProgram, opsiPeriode, opsiProdi } from "../registrasi-ulang/utils";
import PilihRekomendasi from "./component/pilih-rekomendasi";
import Ringkasan from "./component/ringkasan";
import TerapkanSaranDialog from "./component/terapkan-saran-dialog";
import { useFormOptions } from "./component/use-form-options";
import { useRingkasan } from "./component/use-ringkasan";
import { defaultParams, endpoint, opsiProdiJenisProgram, paramsRingkasan, saranBisaDiterapkan, siapMuat, teksKuota, type BarisRekomendasi, type Params } from "./utils";

const Filter = lazy(() => import("./component/filter"));

const formatNilai = (n: number) => n.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Index() {
   const [search, setSearch] = useState("");
   const [params, setParams] = useState<Params>(defaultParams);
   const { data: opsi } = useFormOptions();
   const ringkasan = useRingkasan(params);

   const optionsPeriode = useMemo(() => (opsi ? opsiPeriode(opsi) : []), [opsi]);
   const optionsJenisProgram = useMemo(() => (opsi ? opsiJenisProgram(opsi, params.id_periode_pendaftaran) : []), [opsi, params.id_periode_pendaftaran]);
   const lingkup = ringkasan.data?.lingkup ?? null;
   // Satu jenis program dipilih: prodi yang dibuka di sana; selain itu semua prodi periode (atau semua periode).
   const optionsProdi = useMemo(
      () => (siapMuat(params) ? opsiProdiJenisProgram(lingkup) : opsi ? opsiProdi(opsi, params.id_periode_pendaftaran) : []),
      [params, lingkup, opsi],
   );
   const namaPeriode = useMemo(() => new Map((opsi?.periode_pendaftaran ?? []).map((p) => [p.id, labelPeriode(p)])), [opsi]);

   const handleSearch = () => setParams((prev) => ({ ...prev, search: search.trim() }));
   const columns = useMemo(() => buatKolom(namaPeriode), [namaPeriode]);

   return (
      <PageTransition>
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
               Tandai prodi yang direkomendasikan lulus untuk tiap pendaftar dari pilihannya. Rekomendasi menjadi keputusan awal di tab Kelulusan periode. Saran
               sistem dan peringkat dihitung per jenis program; pilih periode dan jenis program untuk melihat kuota dan menerapkan saran.
            </p>
            <BoneSuspense name="kelulusan_rekomendasi_prodi_filter">
               <Filter
                  search={search}
                  setSearch={setSearch}
                  handleSearch={handleSearch}
                  params={params}
                  setParams={setParams}
                  optionsPeriode={optionsPeriode}
                  optionsJenisProgram={optionsJenisProgram}
                  optionsProdi={optionsProdi}
               />
            </BoneSuspense>

            <Ringkasan data={ringkasan.data} isLoading={ringkasan.isLoading} error={ringkasan.error} refetch={ringkasan.refetch} />
            <CardTable
               title="Rekomendasi Pendaftar"
               endpoint={endpoint}
               columns={columns}
               params={params}
               skeletonName="kelulusan_rekomendasi_prodi_table"
               cardAction={
                  <TerapkanSaranDialog
                     params={paramsRingkasan(params)}
                     disabled={!saranBisaDiterapkan(lingkup)}
                     petunjuk={lingkup ? undefined : "Pilih periode dan jenis program untuk menerapkan saran."}
                  />
               }
            />
         </div>
      </PageTransition>
   );
}

const namaProdi = (b: BarisRekomendasi, id: string | null) => (id === null ? null : (b.pilihan.find((p) => p.id_program_studi === id)?.nama ?? null));

const buatKolom = (namaPeriode: Map<string, string>) =>
   defineColumns<BarisRekomendasi>()([
      {
         id: "peringkat",
         header: "peringkat",
         cell: ({ row }) => <span className="tabular-nums text-muted-foreground">{row.original.peringkat ?? "—"}</span>,
      },
      {
         id: "pendaftar",
         header: "pendaftar",
         cell: ({ row }) => (
            <div className="min-w-44">
               <div className="font-medium">{row.original.nama}</div>
               <div className="font-mono text-sm tabular-nums text-muted-foreground">{row.original.kode}</div>
            </div>
         ),
         meta: { className: "whitespace-normal" },
      },
      {
         id: "periode",
         header: "periode",
         cell: ({ row }) => (
            <div className="min-w-40">
               <div className="text-sm">{namaPeriode.get(row.original.id_periode_pendaftaran) ?? "-"}</div>
               <div className="text-xs text-muted-foreground">{row.original.jenis_program}</div>
            </div>
         ),
         meta: { className: "whitespace-normal" },
      },
      {
         id: "nilai",
         header: "nilai akhir",
         cell: ({ row }) =>
            row.original.nilai_akhir === null ? (
               <div className="min-w-32">
                  <div>—</div>
                  {row.original.alasan ? <div className="text-xs text-muted-foreground">{row.original.alasan}</div> : null}
               </div>
            ) : (
               <span className="font-semibold tabular-nums">{formatNilai(row.original.nilai_akhir)}</span>
            ),
         meta: { className: "whitespace-normal" },
      },
      {
         id: "pilihan",
         header: "pilihan prodi",
         cell: ({ row }) => (
            <ul className="min-w-44 space-y-0.5 text-sm">
               {row.original.pilihan.map((p) => (
                  <li key={p.id_program_studi} className="flex flex-wrap items-center gap-1.5">
                     <span>
                        {p.pilihan_ke}. {p.nama}
                     </span>
                     <span className="text-xs tabular-nums text-muted-foreground">({teksKuota(p.kuota)})</span>
                     {p.id_program_studi === row.original.diterima ? <Badge>Diterima</Badge> : null}
                  </li>
               ))}
            </ul>
         ),
         meta: { className: "whitespace-normal" },
      },
      {
         id: "saran",
         header: "saran sistem",
         cell: ({ row }) => <span className="text-sm">{namaProdi(row.original, row.original.saran) ?? "—"}</span>,
         meta: { className: "whitespace-normal" },
      },
      {
         id: "rekomendasi",
         header: "rekomendasi",
         cell: ({ row }) => {
            const { rekomendasi, saran } = row.original;
            const beda = rekomendasi !== null && saran !== null && rekomendasi !== saran;
            return (
               <div className="flex items-center gap-1.5">
                  <PilihRekomendasi baris={row.original} disabled={row.original.terkunci} />
                  {beda ? (
                     <Tooltip>
                        <TooltipTrigger asChild>
                           <TriangleAlert className="size-4 shrink-0 text-amber-600" aria-label="Berbeda dari saran sistem" />
                        </TooltipTrigger>
                        <TooltipContent>Berbeda dari saran sistem</TooltipContent>
                     </Tooltip>
                  ) : null}
               </div>
            );
         },
      },
   ]);
