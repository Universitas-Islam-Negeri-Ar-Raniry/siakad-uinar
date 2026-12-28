import CardTable from "@/components/card-table";
import { PageTransition } from "@/components/page-transition";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import FotoThumbnail from "@/pages/pendaftar/component/foto-thumbnail";
import { BoneSuspense } from "boneyard-js/react";
import { RotateCcw } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import DialogEkspor from "./component/dialog-ekspor";
import { defaultParams, endpoint, type BiodataRow, type OpsiBiodata, type Params } from "./utils";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [params, setParams] = useState<Params>(defaultParams);
   const { content: opsi } = useGetQueryDetail<Partial<OpsiBiodata>>({ endpoint, id: "opsi" });

   return (
      <PageTransition>
         <CardTable
            title="Biodata Pendaftar"
            endpoint={endpoint}
            columns={columns}
            params={params}
            skeletonName="laporan_pendaftar_biodata_tabel"
            searchNode={
               <BoneSuspense name="laporan_pendaftar_biodata_filter">
                  <Filter params={params} setParams={setParams} opsi={opsi} />
               </BoneSuspense>
            }
            cardAction={
               <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="ghost" disabled={!Object.values(params).some(Boolean)} onClick={() => setParams(defaultParams)}>
                     <RotateCcw aria-hidden /> Reset Filter
                  </Button>
                  <DialogEkspor params={params} opsi={opsi} />
               </div>
            }
         />
      </PageTransition>
   );
}

const gabung = (bagian: string[], pemisah: string) => bagian.filter(Boolean).join(pemisah);

const columns = defineColumns<BiodataRow>()([
   {
      id: "foto",
      header: "foto",
      cell: ({ row }) => <FotoThumbnail key={row.original.id} id={row.original.id} ada={row.original.foto_ada} />,
      meta: { className: "w-16" },
   },
   {
      id: "pendaftar",
      header: "pendaftar",
      cell: ({ row }) => (
         <div className="min-w-44">
            <Link to={`/pendaftar/detail/${row.original.id}`} className="font-medium text-foreground hover:underline">
               {row.original.nama}
            </Link>
            <div className="font-mono text-sm text-muted-foreground tabular-nums">{row.original.kode_pendaftar}</div>
         </div>
      ),
   },
   {
      id: "periode",
      header: "periode pendaftaran",
      cell: ({ row }) => (
         <div className="min-w-44 text-sm">
            <div>{row.original.periode}</div>
            <div className="text-muted-foreground">
               {gabung([row.original.jalur, row.original.gelombang, row.original.sistem_kuliah], " · ")}
            </div>
         </div>
      ),
   },
   {
      id: "pilihan_prodi",
      header: "program studi",
      cell: ({ row }) =>
         row.original.pilihan_prodi.length ? (
            <ul className="min-w-60 space-y-1 text-sm">
               {row.original.pilihan_prodi.map((p) => (
                  <li key={p.pilihan_ke} className="flex items-start gap-2">
                     <span className="shrink-0 text-muted-foreground tabular-nums">{p.pilihan_ke}.</span>
                     <span>{p.nama}</span>
                     {p.lulus && <StatusBadge status="LULUS" />}
                  </li>
               ))}
            </ul>
         ) : (
            <span className="text-sm text-muted-foreground">Belum memilih</span>
         ),
   },
   {
      id: "jenis_kelamin",
      header: "jenis kelamin",
      cell: ({ row }) => <span className="text-sm whitespace-nowrap">{row.original.jenis_kelamin}</span>,
   },
   {
      id: "identitas",
      header: "identitas",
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
         <div className="min-w-44 text-sm">
            <div className="tabular-nums">{row.original.handphone || "-"}</div>
            <div className="break-all text-muted-foreground">{row.original.email}</div>
         </div>
      ),
   },
   {
      id: "domisili",
      header: "domisili",
      cell: ({ row }) => (
         <div className="min-w-52 text-sm">
            <div>{row.original.alamat || "-"}</div>
            <div className="text-muted-foreground">
               {gabung([row.original.kecamatan, row.original.kabupaten, row.original.provinsi], ", ")}
            </div>
         </div>
      ),
   },
   {
      id: "tanggal_daftar",
      header: "tanggal daftar",
      cell: ({ row }) => <span className="text-sm whitespace-nowrap tabular-nums">{row.original.tanggal_daftar}</span>,
   },
   {
      id: "tanggal_daftar_ulang",
      header: "tanggal daftar ulang",
      cell: ({ row }) => <span className="text-sm whitespace-nowrap tabular-nums">{row.original.tanggal_daftar_ulang || "-"}</span>,
   },
]);
