import CardTable from "@/components/card-table";
import { PageTransition } from "@/components/page-transition";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber, formatTanggalID } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { lazy, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AksiKontak from "../../one-day-service/component/aksi-kontak";
import { labelPeriode } from "../../pengaturan/syarat-seleksi/utils";
import { BadgeFase, BadgeNonaktif, BadgeStatus } from "./component/badge-daftar-ulang";
import BatalkanDialog from "./component/batalkan-dialog";
import EksporXlsxButton from "@/components/ekspor-xlsx-button";
import JawabanDialog from "./component/jawaban-dialog";
import LunasDialog from "./component/lunas-dialog";
import PembayaranPopover from "./component/pembayaran-popover";
import Ringkasan from "./component/ringkasan";
import { useFormOptions } from "./component/use-form-options";
import {
   bisaDitandaiLunas,
   defaultParams,
   detailUrl,
   endpoint,
   opsiJenisProgram,
   opsiPeriode,
   opsiProdi,
   type Params,
   type RegistrasiUlangRow,
} from "./utils";

const Filter = lazy(() => import("./component/filter"));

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
            <p className="text-sm text-muted-foreground">
               Pantau dan proses daftar ulang pendaftar yang diterima dari semua periode. NIM terbit saat pembayaran ditandai lunas.
            </p>
            <BoneSuspense name="kelulusan_registrasi_ulang_filter">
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
            <DaftarPendaftar key={Object.values(params).join("|")} params={params} />
         </div>
      </PageTransition>
   );
}

/** Dipasang ulang (key) saat filter berganti agar pilihan baris ikut kosong. */
function DaftarPendaftar({ params }: Readonly<{ params: Params }>) {
   const [dipilih, setDipilih] = useState<string[]>([]);
   // Tabel dipasang ulang setelah tandai lunas massal agar pilihan baris (yang kini lunas) ikut kosong.
   const [versi, setVersi] = useState(0);
   const kosongkanPilihan = () => {
      setDipilih([]);
      setVersi((v) => v + 1);
   };

   return (
      <CardTable
         key={versi}
         title="Pendaftar Diterima"
         endpoint={endpoint}
         columns={columns}
         params={params}
         enableRowSelection
         onSelectionChange={setDipilih}
         getRowId={(row) => row.id}
         skeletonName="kelulusan_registrasi_ulang_table"
         cardAction={
            <div className="flex flex-wrap gap-2">
               <EksporXlsxButton endpoint={endpoint} params={params} namaBerkas="registrasi-ulang.xlsx" />
               <LunasDialog
                  idPendaftar={dipilih}
                  disabled={dipilih.length === 0}
                  label={`Tandai lunas (${formatNumber(dipilih.length)})`}
                  onBerhasil={kosongkanPilihan}
               />
            </div>
         }
      />
   );
}

const columns = defineColumns<RegistrasiUlangRow>()([
   {
      id: "pendaftar",
      header: "pendaftar",
      cell: ({ row }) => (
         <div className="min-w-48">
            <div className="flex flex-wrap items-center gap-1.5">
               <Link to={detailUrl(row.original.id)} className="font-medium text-foreground underline-offset-4 hover:underline">
                  {row.original.nama_mahasiswa}
               </Link>
               {row.original.aktif ? null : <BadgeNonaktif />}
            </div>
            <div className="text-sm text-muted-foreground font-mono tabular-nums">{row.original.kode_pendaftar}</div>
         </div>
      ),
      meta: { className: "whitespace-normal" },
   },
   {
      id: "kontak",
      header: "kontak",
      cell: ({ row }) => (
         <AksiKontak nama={row.original.nama_mahasiswa} handphone={row.original.handphone} telepon={row.original.telepon} email={row.original.email} />
      ),
   },
   {
      id: "periode",
      header: "periode",
      cell: ({ row }) => {
         const p = row.original.periode_pendaftaran;
         return (
            <div className="min-w-40 space-y-1">
               <div className="text-sm">{labelPeriode({ id: "-", ...p })}</div>
               <BadgeFase row={row.original} />
            </div>
         );
      },
      meta: { className: "whitespace-normal" },
   },
   {
      id: "prodi",
      header: "program studi",
      cell: ({ row }) => {
         const prodi = row.original.prodi_diterima;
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
      id: "konfirmasi",
      header: "konfirmasi",
      cell: ({ row }) => (
         <span className="whitespace-nowrap">{row.original.daftar_ulang ? formatTanggalID(row.original.daftar_ulang.dikonfirmasi_pada, "dd MMM yyyy") : "-"}</span>
      ),
   },
   {
      id: "status",
      header: "status",
      cell: ({ row }) => (
         <div className="flex items-center gap-1">
            <BadgeStatus row={row.original} />
            {row.original.status === "LUNAS" && !row.original.nim_dibatalkan && row.original.daftar_ulang ? (
               <PembayaranPopover daftarUlang={row.original.daftar_ulang} />
            ) : null}
         </div>
      ),
   },
   {
      id: "nim",
      header: "NIM",
      cell: ({ row }) => <span className="font-mono tabular-nums">{row.original.daftar_ulang?.nim ?? "-"}</span>,
   },
   {
      id: "aksi",
      header: "aksi",
      cell: ({ row }) => (
         <div className="flex gap-1">
            {bisaDitandaiLunas(row.original) ? <LunasDialog idPendaftar={[row.original.id]} disabled={false} label="Lunas" variant="outline" size="sm" /> : null}
            {row.original.daftar_ulang ? <JawabanDialog row={row.original} /> : null}
            {row.original.status === "MENUNGGU_PEMBAYARAN" ? <BatalkanDialog row={row.original} /> : null}
         </div>
      ),
   },
]);
