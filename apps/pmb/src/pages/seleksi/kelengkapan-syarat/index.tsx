import CardTable from "@/components/card-table";
import EksporXlsxButton from "@/components/ekspor-xlsx-button";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import AksiKontak from "@/pages/one-day-service/component/aksi-kontak";
import { BoneSuspense } from "boneyard-js/react";
import { Eye } from "lucide-react";
import { lazy, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { labelPeriode } from "../../pengaturan/syarat-seleksi/utils";
import { useFormOptions } from "../nilai-seleksi/component/use-form-options";
import ItemKelengkapan from "./component/item-kelengkapan";
import Ringkasan from "./component/ringkasan";
import TandaDihubungi from "./component/tanda-dihubungi";
import { defaultParams, endpoint, LABEL_STATUS, opsiJenisProgram, opsiPeriode, type KelengkapanRow, type Params, type StatusKelengkapan } from "./utils";

const Filter = lazy(() => import("./component/filter"));

const varianStatus: Record<StatusKelengkapan, "default" | "secondary" | "destructive"> = {
   SUDAH_FINALISASI: "default",
   SIAP_FINALISASI: "secondary",
   BELUM_LENGKAP: "destructive",
};

export default function Index() {
   const [search, setSearch] = useState("");
   const [params, setParams] = useState<Params>(defaultParams);
   const { data: opsi } = useFormOptions();

   const optionsPeriode = useMemo(() => (opsi ? opsiPeriode(opsi) : []), [opsi]);
   const optionsJenisProgram = useMemo(() => (opsi ? opsiJenisProgram(opsi, params.id_periode_pendaftaran) : []), [opsi, params.id_periode_pendaftaran]);

   const handleSearch = () => setParams((prev) => ({ ...prev, search: search.trim() }));

   return (
      <PageTransition>
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
               Kelengkapan data pendaftaran pendaftar aktif dari semua periode. Hubungi pendaftar yang datanya belum lengkap, lalu tandai sudah dihubungi.
            </p>
            <BoneSuspense name="seleksi_kelengkapan_syarat_filter">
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
               title="Kelengkapan Pendaftar"
               endpoint={endpoint}
               columns={columns}
               params={params}
               skeletonName="seleksi_kelengkapan_syarat_tabel"
               cardAction={<EksporXlsxButton endpoint={endpoint} params={params} namaBerkas="kelengkapan-syarat.xlsx" />}
            />
         </div>
      </PageTransition>
   );
}

const columns = defineColumns<KelengkapanRow>()([
   {
      id: "pendaftar",
      header: "pendaftar",
      cell: ({ row }) => (
         <div className="min-w-48">
            <div className="font-medium">{row.original.nama_mahasiswa}</div>
            <div className="font-mono text-sm text-muted-foreground tabular-nums">{row.original.kode_pendaftar}</div>
            <div className="text-xs text-muted-foreground">
               {labelPeriode({ id: "-", ...row.original.periode_pendaftaran })}
               {row.original.jenis_program ? ` · ${row.original.jenis_program.nama}` : ""}
            </div>
         </div>
      ),
      meta: { className: "whitespace-normal" },
   },
   {
      id: "kelengkapan",
      header: "kelengkapan",
      cell: ({ row }) => <ItemKelengkapan row={row.original} />,
      meta: { className: "whitespace-normal" },
   },
   {
      id: "status",
      header: "status",
      cell: ({ row }) => <Badge variant={varianStatus[row.original.status]}>{LABEL_STATUS[row.original.status]}</Badge>,
   },
   {
      id: "kontak",
      header: "kontak",
      cell: ({ row }) => <AksiKontak nama={row.original.nama_mahasiswa} handphone={row.original.handphone} telepon={row.original.telepon} email={row.original.email} />,
   },
   {
      id: "dihubungi",
      header: "dihubungi",
      cell: ({ row }) => <TandaDihubungi row={row.original} />,
   },
   {
      id: "aksi",
      header: "",
      cell: ({ row }) => (
         <Button variant="outline" size="icon" asChild>
            <Link to={`/pendaftar/detail/${row.original.id}`} aria-label={`Detail ${row.original.nama_mahasiswa}`}>
               <Eye aria-hidden />
            </Link>
         </Button>
      ),
   },
]);
