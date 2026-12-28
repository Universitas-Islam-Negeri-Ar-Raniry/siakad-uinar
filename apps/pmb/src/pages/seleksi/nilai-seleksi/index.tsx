import CardTable from "@/components/card-table";
import EksporXlsxButton from "@/components/ekspor-xlsx-button";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { defineColumns } from "@/lib/define-columns";
import { BoneSuspense } from "boneyard-js/react";
import { lazy, useMemo, useState } from "react";
import { labelPeriode } from "../../pengaturan/syarat-seleksi/utils";
import NilaiTahapan from "./component/nilai-tahapan";
import Ringkasan from "./component/ringkasan";
import { useFormOptions } from "./component/use-form-options";
import {
   defaultParams,
   endpoint,
   formatNilai,
   LABEL_STATUS_NILAI,
   opsiJenisProgram,
   opsiPeriode,
   opsiProdi,
   type NilaiSeleksiRow,
   type Params,
   type StatusNilai,
} from "./utils";

const Filter = lazy(() => import("./component/filter"));

const varianStatus: Record<StatusNilai, "default" | "secondary" | "outline" | "destructive"> = {
   LENGKAP: "default",
   BELUM_LENGKAP: "secondary",
   TIDAK_HADIR: "destructive",
   TANPA_TAHAPAN: "outline",
};

export default function Index() {
   const [search, setSearch] = useState("");
   const [params, setParams] = useState<Params>(defaultParams);
   const { data: opsi } = useFormOptions();

   const optionsPeriode = useMemo(() => (opsi ? opsiPeriode(opsi) : []), [opsi]);
   const optionsJenisProgram = useMemo(() => (opsi ? opsiJenisProgram(opsi, params.id_periode_pendaftaran) : []), [opsi, params.id_periode_pendaftaran]);
   const optionsProdi = useMemo(() => (opsi ? opsiProdi(opsi, params.id_periode_pendaftaran) : []), [opsi, params.id_periode_pendaftaran]);

   const handleSearch = () => setParams((prev) => ({ ...prev, search: search.trim() }));

   return (
      <PageTransition>
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Rekap nilai seleksi peserta terverifikasi dari semua periode. Nilai diisi di menu Jadwal Seleksi.</p>
            <BoneSuspense name="seleksi_nilai_seleksi_filter">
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
            <Ringkasan params={params} />
            <CardTable
               title="Nilai Peserta"
               endpoint={endpoint}
               columns={columns}
               params={params}
               skeletonName="seleksi_nilai_seleksi_table"
               cardAction={<EksporXlsxButton endpoint={endpoint} params={params} namaBerkas="nilai-seleksi.xlsx" />}
            />
         </div>
      </PageTransition>
   );
}

const columns = defineColumns<NilaiSeleksiRow>()([
   {
      id: "pendaftar",
      header: "pendaftar",
      cell: ({ row }) => (
         <div className="min-w-48">
            <div className="font-medium">{row.original.nama_mahasiswa}</div>
            <div className="font-mono text-sm text-muted-foreground tabular-nums">{row.original.kode_pendaftar}</div>
         </div>
      ),
      meta: { className: "whitespace-normal" },
   },
   {
      id: "periode",
      header: "periode",
      cell: ({ row }) => (
         <div className="min-w-40">
            <div className="text-sm">{labelPeriode({ id: "-", ...row.original.periode_pendaftaran })}</div>
            <div className="text-xs text-muted-foreground">{row.original.jenis_program?.nama ?? "-"}</div>
         </div>
      ),
      meta: { className: "whitespace-normal" },
   },
   {
      id: "pilihan",
      header: "pilihan prodi",
      cell: ({ row }) =>
         row.original.pilihan.length ? (
            <ol className="min-w-44 space-y-0.5 text-sm">
               {row.original.pilihan.map((p) => (
                  <li key={p.pilihan_ke}>
                     <span className="text-muted-foreground tabular-nums">{p.pilihan_ke}.</span> {p.prodi}
                  </li>
               ))}
            </ol>
         ) : (
            "-"
         ),
      meta: { className: "whitespace-normal" },
   },
   {
      id: "tahapan",
      header: "nilai tahapan",
      cell: ({ row }) => <NilaiTahapan tahapan={row.original.tahapan} />,
      meta: { className: "whitespace-normal" },
   },
   {
      id: "nilai_akhir",
      header: "nilai akhir",
      cell: ({ row }) => (
         <span className="text-base font-semibold tabular-nums">{row.original.nilai_akhir === null ? "—" : formatNilai(row.original.nilai_akhir)}</span>
      ),
   },
   {
      id: "status",
      header: "status",
      cell: ({ row }) => (
         <div className="min-w-36 space-y-1">
            <Badge variant={varianStatus[row.original.status]}>{LABEL_STATUS_NILAI[row.original.status]}</Badge>
            {row.original.alasan && row.original.status !== "TANPA_TAHAPAN" ? <div className="text-xs text-muted-foreground">{row.original.alasan}</div> : null}
         </div>
      ),
      meta: { className: "whitespace-normal" },
   },
]);
