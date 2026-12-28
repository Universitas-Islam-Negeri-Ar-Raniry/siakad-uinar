import CardTable from "@/components/card-table";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber, formatTanggalID } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { Info } from "lucide-react";
import { lazy, useMemo, useState } from "react";
import GenerateDialog from "./component/generate-dialog";
import Ringkasan from "./component/ringkasan";
import { useRingkasan } from "./component/use-ringkasan";
import { useFormOptions } from "./component/use-form-options";
import { labelPeriode } from "../../pengaturan/syarat-seleksi/utils";
import {
   cakupanLengkap,
   defaultParams,
   endpoint,
   LABEL_STATUS_GENERATE,
   opsiPeriode,
   opsiProdiPeriode,
   type GenerateMahasiswaRow,
   type Params,
   type StatusGenerate,
} from "./utils";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState("");
   const [params, setParams] = useState<Params>(defaultParams);
   const { data: opsi } = useFormOptions();

   const optionsPeriode = useMemo(() => (opsi ? opsiPeriode(opsi) : []), [opsi]);
   const optionsProdi = useMemo(() => (opsi ? opsiProdiPeriode(opsi, params.id_periode_pendaftaran) : []), [opsi, params.id_periode_pendaftaran]);

   const handleSearch = () => setParams((prev) => ({ ...prev, search: search.trim() }));

   return (
      <PageTransition>
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
               Salin pendaftar yang diterima, sudah lunas daftar ulang, dan memiliki NIM menjadi mahasiswa SIAKAD.
            </p>
            <BoneSuspense name="kelulusan_generate_mahasiswa_filter">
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
            <DaftarPendaftar key={`${params.id_periode_pendaftaran}-${params.id_program_studi}`} params={params} />
         </div>
      </PageTransition>
   );
}

/** Dipasang ulang (key) saat cakupan berganti agar pilihan baris ikut kosong. */
function DaftarPendaftar({ params }: Readonly<{ params: Params }>) {
   const [dipilih, setDipilih] = useState<string[]>([]);
   // Generate memakai kurikulum dan prodi tujuan, jadi hanya bisa untuk satu periode + prodi.
   const bisaGenerate = cakupanLengkap(params);
   const { data: opsi } = useFormOptions();
   const { content: ringkasan } = useRingkasan(params);
   const siap = ringkasan?.siap ?? 0;

   return (
      <div className="space-y-4">
         <Ringkasan params={params} />
         {bisaGenerate ? null : (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
               <Info className="size-4 shrink-0" aria-hidden="true" />
               Pilih periode pendaftaran dan program studi untuk generate mahasiswa.
            </p>
         )}
         <CardTable
            title="Pendaftar Diterima"
            endpoint={endpoint}
            columns={columns}
            params={params}
            enableRowSelection={bisaGenerate}
            onSelectionChange={setDipilih}
            getRowId={(row) => row.id}
            skeletonName="kelulusan_generate_mahasiswa_table"
            cardAction={
               <div className="flex flex-wrap gap-2">
                  <GenerateDialog
                     params={params}
                     opsi={opsi}
                     idPendaftar={dipilih}
                     jumlah={dipilih.length}
                     disabled={!bisaGenerate || dipilih.length === 0}
                     label={`Generate terpilih (${formatNumber(dipilih.length)})`}
                     variant="outline"
                  />
                  <GenerateDialog
                     params={params}
                     opsi={opsi}
                     jumlah={siap}
                     disabled={!bisaGenerate || siap === 0}
                     label={`Generate semua yang siap (${formatNumber(siap)})`}
                  />
               </div>
            }
         />
      </div>
   );
}

const varianStatus: Record<StatusGenerate, "default" | "secondary" | "outline"> = {
   SIAP: "default",
   SUDAH: "secondary",
   MENUNGGU_PEMBAYARAN: "outline",
   BELUM_DAFTAR_ULANG: "outline",
};

const columns = defineColumns<GenerateMahasiswaRow>()([
   {
      header: "kode pendaftar",
      accessorKey: "kode_pendaftar",
      cell: ({ row }) => <span className="font-mono">{row.original.kode_pendaftar}</span>,
   },
   {
      id: "nama",
      header: "nama",
      cell: ({ row }) => (
         <div className="min-w-0">
            <div>{row.original.nama_mahasiswa}</div>
            <div className="text-xs text-muted-foreground tabular-nums">{row.original.nik}</div>
         </div>
      ),
      meta: { className: "whitespace-normal" },
   },
   {
      header: "jk",
      accessorKey: "jenis_kelamin",
      meta: { className: "w-16 text-center" },
   },
   {
      id: "periode",
      header: "periode",
      cell: ({ row }) => <span className="text-sm">{labelPeriode({ id: "-", ...row.original.periode_pendaftaran })}</span>,
      meta: { className: "whitespace-normal" },
   },
   {
      id: "prodi",
      header: "program studi",
      cell: ({ row }) => {
         const prodi = row.original.prodi_diterima;
         return prodi ? `${prodi.jenjang} ${prodi.nama}` : "-";
      },
      meta: { className: "whitespace-normal" },
   },
   {
      id: "jenis_program",
      header: "jenis program",
      cell: ({ row }) => row.original.jenis_program?.nama ?? "-",
   },
   {
      id: "nim",
      header: "NIM",
      cell: ({ row }) => <span className="font-mono">{row.original.daftar_ulang?.nim ?? "-"}</span>,
   },
   {
      id: "lunas",
      header: "lunas",
      cell: ({ row }) => (row.original.daftar_ulang?.lunas_pada ? formatTanggalID(row.original.daftar_ulang.lunas_pada, "dd MMM yyyy") : "-"),
   },
   {
      id: "status",
      header: "status",
      cell: ({ row }) => <Badge variant={varianStatus[row.original.status]}>{LABEL_STATUS_GENERATE[row.original.status]}</Badge>,
   },
]);
