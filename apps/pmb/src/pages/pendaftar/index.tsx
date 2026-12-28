import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { formatTanggalID } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import FotoThumbnail from "./component/foto-thumbnail";
import { paramsDariUrl } from "./component/params-dari-url";
import { useFormOptions } from "./component/use-form-options";
import {
   endpoint,
   labelJenisKelamin,
   labelJenisProgram,
   labelKebutuhanKhusus,
   labelPeriode,
   labelStatusVerifikasiBerkas,
   type Params,
   type PendaftarRow,
   type StatusVerifikasiBerkas,
} from "./utils";

const Filter = lazy(() => import("./component/filter"));
const ChipFilterBeranda = lazy(() => import("./component/chip-filter-beranda"));

const VARIAN_VERIFIKASI: Record<StatusVerifikasiBerkas, "default" | "destructive" | "secondary" | "outline"> = {
   BELUM_FINALISASI: "outline",
   PERLU_VERIFIKASI: "secondary",
   MENUNGGU_PERBAIKAN: "destructive",
   TERVERIFIKASI: "default",
};

export default function Index() {
   const shouldReduceMotion = useReducedMotion();
   const location = useLocation();
   // Filter awal dari query string agar tautan antrian dashboard langsung terfilter.
   const [params, setParams] = useState<Params>(() => paramsDariUrl(location.search));
   const [search, setSearch] = useState<string>(params.search);
   const { optionsPeriodePendaftaran, optionsJenisProgram } = useFormOptions();

   const handleSearch = () => {
      setParams((prev) => ({
         ...prev,
         search: search.trim(),
      }));
   };

   return (
      <PageTransition>
         <CardTable
            title="Pendaftar"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <>
                  <Suspense fallback={null}>
                     <ChipFilterBeranda params={params} setParams={setParams} />
                  </Suspense>
                  <BoneSuspense name="pendaftar_filter">
                     <Filter
                        search={search}
                        setSearch={setSearch}
                        handleSearch={handleSearch}
                        params={params}
                        setParams={setParams}
                        optionsPeriodePendaftaran={optionsPeriodePendaftaran}
                        optionsJenisProgram={optionsJenisProgram}
                     />
                  </BoneSuspense>
               </>
            }
            cardAction={
               <motion.div
                  whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
               >
                  <Button asChild>
                     <Link to={`${endpoint}/forms`}>
                        <Plus /> Tambah
                     </Link>
                  </Button>
               </motion.div>
            }
         />
      </PageTransition>
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<PendaftarRow>()([
      {
         header: "aksi",
         accessorKey: "id",
         cell: ({ getValue }) => <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} />,
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         id: "pendaftar",
         header: "pendaftar",
         cell: ({ row }) => (
            <div className="flex min-w-56 items-center gap-3">
               <FotoThumbnail key={row.original.id} id={row.original.id} ada={row.original.foto_ada} />
               <div className="min-w-0">
                  <div className="truncate font-medium text-foreground">{row.original.nama_mahasiswa}</div>
                  <div className="text-sm text-muted-foreground">
                     <span className="font-mono tabular-nums">{row.original.kode_pendaftar}</span>
                     {labelJenisKelamin(row.original.jenis_kelamin) && ` · ${labelJenisKelamin(row.original.jenis_kelamin)}`}
                  </div>
               </div>
            </div>
         ),
      },
      {
         id: "identitas",
         header: "NIK / NISN",
         cell: ({ row }) => (
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
               <dt className="text-muted-foreground">NIK</dt>
               <dd className="font-mono tabular-nums">{row.original.nik}</dd>
               <dt className="text-muted-foreground">NISN</dt>
               <dd className="font-mono tabular-nums">{row.original.nisn}</dd>
            </dl>
         ),
      },
      {
         id: "kontak",
         header: "kontak",
         cell: ({ row }) => (
            <div className="min-w-0 text-sm">
               <div className="truncate text-foreground">{row.original.email}</div>
               <div className="text-muted-foreground tabular-nums">{row.original.handphone || "-"}</div>
            </div>
         ),
      },
      {
         id: "periode",
         header: "periode pendaftaran",
         cell: ({ row }) => (
            <div className="min-w-48 text-sm">
               <div className="text-foreground">{labelPeriode(row.original.periode_pendaftaran) || "-"}</div>
               <div className="text-muted-foreground tabular-nums">
                  Daftar {formatTanggalID(row.original.tanggal_daftar, "dd MMM yyyy")}
               </div>
            </div>
         ),
      },
      {
         id: "jenis_program",
         header: "jenis program",
         cell: ({ row }) => (
            <span className="text-sm text-foreground">{labelJenisProgram(row.original.jenis_program_periode_pendaftaran) || "-"}</span>
         ),
      },
      {
         id: "kebutuhan_khusus",
         header: "kebutuhan khusus",
         cell: ({ row }) =>
            row.original.kebutuhan_khusus === iya_tidak.IYA ? (
               <div className="max-w-56 text-sm text-foreground">
                  {labelKebutuhanKhusus(row.original.kebutuhan_khusus_pendaftar) || "Ya"}
               </div>
            ) : (
               <span className="text-sm text-muted-foreground">Tidak</span>
            ),
      },
      {
         id: "bayar_formulir",
         header: "bayar formulir",
         cell: ({ row }) =>
            row.original.status_bayar_formulir === iya_tidak.IYA ? (
               <Badge>Sudah bayar</Badge>
            ) : (
               <Badge variant="outline" className="text-muted-foreground">
                  Belum bayar
               </Badge>
            ),
         meta: {
            className: "w-32 text-center",
         },
      },
      {
         id: "status",
         header: "status",
         cell: ({ row }) => (
            <div className="flex flex-col items-center gap-1">
               <StatusBadge status={row.original.aktif === iya_tidak.IYA ? "AKTIF" : "TIDAK_AKTIF"} />
               <Badge variant="outline" className="text-muted-foreground">
                  {row.original.finalisasi_data === iya_tidak.IYA ? "Data final" : "Belum final"}
               </Badge>
               {row.original.status_verifikasi_berkas && row.original.status_verifikasi_berkas !== "BELUM_FINALISASI" && (
                  <Badge variant={VARIAN_VERIFIKASI[row.original.status_verifikasi_berkas]}>
                     {labelStatusVerifikasiBerkas[row.original.status_verifikasi_berkas]}
                  </Badge>
               )}
            </div>
         ),
         meta: {
            className: "w-40 text-center",
         },
      },
   ]);
