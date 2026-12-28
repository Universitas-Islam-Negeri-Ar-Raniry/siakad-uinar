import CardTable from "@/components/card-table";
import EksporXlsxButton from "@/components/ekspor-xlsx-button";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { queryClient } from "@/hooks/queryClient";
import { defineColumns } from "@/lib/define-columns";
import { BoneSuspense } from "boneyard-js/react";
import { FileSearch } from "lucide-react";
import { lazy, useMemo, useState } from "react";
import { labelPeriode } from "../../pengaturan/syarat-seleksi/utils";
import { useFormOptions } from "../nilai-seleksi/component/use-form-options";
import DialogVerifikasi from "./component/dialog-verifikasi";
import Ringkasan from "./component/ringkasan";
import {
   defaultParams,
   endpoint,
   LABEL_STATUS_BERKAS,
   labelStatusVerifikasiBerkas,
   opsiJenisProgram,
   opsiPeriode,
   ringkasanEndpoint,
   teksBerkas,
   type Params,
   type StatusBerkas,
   type StatusVerifikasiBerkas,
   type SyaratSeleksiRow,
} from "./utils";

const Filter = lazy(() => import("./component/filter"));

type Varian = "default" | "secondary" | "outline" | "destructive";

const varianStatus: Record<StatusVerifikasiBerkas, Varian> = {
   TERVERIFIKASI: "default",
   PERLU_VERIFIKASI: "secondary",
   MENUNGGU_PERBAIKAN: "destructive",
   BELUM_FINALISASI: "outline",
};

const varianFoto: Record<StatusBerkas, Varian> = { VALID: "default", MENUNGGU: "secondary", TIDAK_VALID: "destructive" };

export default function Index() {
   const [search, setSearch] = useState("");
   const [params, setParams] = useState<Params>(defaultParams);
   const [dipilih, setDipilih] = useState<SyaratSeleksiRow | null>(null);
   const [columns] = useState(() => buatKolom(setDipilih));
   const { data: opsi } = useFormOptions();

   const optionsPeriode = useMemo(() => (opsi ? opsiPeriode(opsi) : []), [opsi]);
   const optionsJenisProgram = useMemo(() => (opsi ? opsiJenisProgram(opsi, params.id_periode_pendaftaran) : []), [opsi, params.id_periode_pendaftaran]);

   const handleSearch = () => setParams((prev) => ({ ...prev, search: search.trim() }));

   const tutup = (open: boolean) => {
      if (open) return;
      setDipilih(null);
      // Status dan jumlah berkas bisa berubah setelah verifikasi; baris bisa pindah status.
      void queryClient.invalidateQueries({ queryKey: [endpoint] });
      void queryClient.invalidateQueries({ queryKey: [ringkasanEndpoint] });
   };

   return (
      <PageTransition>
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Rekap syarat administrasi pendaftar aktif dari semua periode. Periksa dan verifikasi berkas langsung dari tabel.</p>
            <BoneSuspense name="seleksi_syarat_seleksi_filter">
               <Filter
                  search={search}
                  setSearch={setSearch}
                  handleSearch={handleSearch}
                  params={params}
                  setParams={setParams}
                  optionsPeriode={optionsPeriode}
                  optionsJenisProgram={optionsJenisProgram}
               />
            </BoneSuspense>
            <Ringkasan params={params} setParams={setParams} />
            <CardTable
               title="Syarat Pendaftar"
               endpoint={endpoint}
               columns={columns}
               params={params}
               skeletonName="seleksi_syarat_seleksi_table"
               cardAction={<EksporXlsxButton endpoint={endpoint} params={params} namaBerkas="syarat-seleksi.xlsx" />}
            />
            <DialogVerifikasi pendaftar={dipilih} open={dipilih !== null} onOpenChange={tutup} />
         </div>
      </PageTransition>
   );
}

function RincianBerkas({ berkas }: Readonly<{ berkas: SyaratSeleksiRow["berkas"] }>) {
   const catatan = [
      { n: berkas.menunggu, teks: "menunggu", varian: "secondary" as const },
      { n: berkas.tidak_valid, teks: "tidak valid", varian: "destructive" as const },
      { n: berkas.belum_diunggah, teks: "belum diunggah", varian: "outline" as const },
   ].filter((c) => c.n > 0);

   return (
      <div className="min-w-36 space-y-1">
         <div className="font-semibold tabular-nums">{teksBerkas(berkas)}</div>
         {catatan.length > 0 && (
            <div className="flex flex-wrap gap-1">
               {catatan.map((c) => (
                  <Badge key={c.teks} variant={c.varian} className="tabular-nums">
                     {c.n} {c.teks}
                  </Badge>
               ))}
            </div>
         )}
      </div>
   );
}

const buatKolom = (onPilih: (row: SyaratSeleksiRow) => void) =>
   defineColumns<SyaratSeleksiRow>()([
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
         id: "berkas",
         header: "berkas",
         cell: ({ row }) => <RincianBerkas berkas={row.original.berkas} />,
         meta: { className: "whitespace-normal" },
      },
      {
         id: "foto",
         header: "pas foto",
         cell: ({ row }) =>
            row.original.foto ? (
               <Badge variant={varianFoto[row.original.foto]}>{LABEL_STATUS_BERKAS[row.original.foto]}</Badge>
            ) : (
               <Badge variant="outline">Belum diunggah</Badge>
            ),
      },
      {
         id: "status",
         header: "status",
         cell: ({ row }) => <Badge variant={varianStatus[row.original.status]}>{labelStatusVerifikasiBerkas[row.original.status]}</Badge>,
      },
      {
         id: "aksi",
         header: "",
         cell: ({ row }) => (
            <Button size="sm" variant="outline" onClick={() => onPilih(row.original)}>
               <FileSearch aria-hidden="true" />
               Periksa
            </Button>
         ),
      },
   ]);
