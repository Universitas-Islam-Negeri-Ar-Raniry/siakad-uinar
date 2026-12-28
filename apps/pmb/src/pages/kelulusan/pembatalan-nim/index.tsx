import CardTable from "@/components/card-table";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { defineColumns } from "@/lib/define-columns";
import { formatTanggalID } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { lazy, useMemo, useState } from "react";
import { labelPeriode } from "../../pengaturan/syarat-seleksi/utils";
import BatalkanNimDialog from "./component/batalkan-nim-dialog";
import InfoPembatalan from "./component/info-pembatalan";
import { useFormOptions } from "./component/use-form-options";
import {
   bisaDibatalkan,
   defaultParams,
   endpoint,
   LABEL_STATUS_NIM,
   opsiPeriode,
   opsiProdi,
   type Params,
   type PembatalanNimRow,
} from "./utils";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState("");
   const [params, setParams] = useState<Params>(defaultParams);
   const { data: opsi } = useFormOptions();

   const optionsPeriode = useMemo(() => (opsi ? opsiPeriode(opsi) : []), [opsi]);
   const optionsProdi = useMemo(() => (opsi ? opsiProdi(opsi, params.id_periode_pendaftaran) : []), [opsi, params.id_periode_pendaftaran]);

   const handleSearch = () => setParams((prev) => ({ ...prev, search: search.trim() }));

   return (
      <PageTransition>
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
               Batalkan NIM pendaftar yang mengundurkan diri. NIM yang dibatalkan tidak akan diterbitkan lagi.
            </p>
            <BoneSuspense name="kelulusan_pembatalan_nim_filter">
               <Filter
                  search={search}
                  setSearch={setSearch}
                  handleSearch={handleSearch}
                  params={params}
                  setParams={setParams}
                  optionsPeriode={optionsPeriode}
                  optionsProdi={optionsProdi}
               />
            </BoneSuspense>
            <CardTable
               title="Pendaftar ber-NIM"
               endpoint={endpoint}
               columns={columns}
               params={params}
               skeletonName="kelulusan_pembatalan_nim_table"
            />
         </div>
      </PageTransition>
   );
}

const columns = defineColumns<PembatalanNimRow>()([
   {
      id: "pendaftar",
      header: "pendaftar",
      cell: ({ row }) => (
         <div className="min-w-48">
            <div className="flex flex-wrap items-center gap-1.5">
               <span className="font-medium text-foreground">{row.original.nama_mahasiswa}</span>
               {row.original.aktif ? null : (
                  <Badge variant="outline" className="border-destructive/50 text-destructive">
                     Nonaktif
                  </Badge>
               )}
            </div>
            <div className="text-sm text-muted-foreground font-mono tabular-nums">{row.original.kode_pendaftar}</div>
         </div>
      ),
      meta: { className: "whitespace-normal" },
   },
   {
      id: "periode",
      header: "periode",
      cell: ({ row }) => <div className="min-w-40 text-sm">{labelPeriode({ id: "-", ...row.original.periode_pendaftaran })}</div>,
      meta: { className: "whitespace-normal" },
   },
   {
      id: "prodi",
      header: "program studi",
      cell: ({ row }) => {
         const prodi = row.original.prodi;
         return (
            <div className="min-w-40">
               <div>{prodi ? `${prodi.jenjang} ${prodi.nama}` : "-"}</div>
               <div className="text-xs text-muted-foreground">{row.original.jenis_program?.nama ?? "-"}</div>
            </div>
         );
      },
      meta: { className: "whitespace-normal" },
   },
   {
      id: "nim",
      header: "NIM",
      cell: ({ row }) => <span className="font-mono tabular-nums">{row.original.nim}</span>,
   },
   {
      id: "lunas",
      header: "lunas",
      cell: ({ row }) => <span className="whitespace-nowrap">{formatTanggalID(row.original.lunas_pada, "dd MMM yyyy")}</span>,
   },
   {
      id: "siakad",
      header: "SIAKAD",
      cell: ({ row }) =>
         row.original.sudah_mahasiswa ? (
            <Badge variant="secondary">Sudah mahasiswa</Badge>
         ) : (
            <span className="text-muted-foreground">-</span>
         ),
   },
   {
      id: "status",
      header: "status",
      cell: ({ row }) => {
         const { status, pembatalan } = row.original;
         if (status === "AKTIF") return <Badge>{LABEL_STATUS_NIM.AKTIF}</Badge>;
         return (
            <div className="flex items-center gap-1">
               <Badge variant="outline" className="border-destructive/50 text-destructive">
                  {LABEL_STATUS_NIM.DIBATALKAN}
               </Badge>
               {pembatalan ? <InfoPembatalan pembatalan={pembatalan} /> : null}
            </div>
         );
      },
   },
   {
      id: "aksi",
      header: "aksi",
      cell: ({ row }) => (bisaDibatalkan(row.original) ? <BatalkanNimDialog row={row.original} /> : null),
   },
]);
