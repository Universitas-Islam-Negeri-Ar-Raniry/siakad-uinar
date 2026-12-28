import CardTable from "@/components/card-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { formatTanggalID } from "@/lib/utils";
import { Eye, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint, type DaftarUlangOdsRow, type PropsTabOds } from "../utils";
import AksiKontak from "./aksi-kontak";

const STATUS: Record<DaftarUlangOdsRow["status"], { label: string; varian: "default" | "secondary" | "outline" }> = {
   BELUM: { label: "Belum konfirmasi", varian: "outline" },
   MENUNGGU_PEMBAYARAN: { label: "Menunggu pembayaran", varian: "secondary" },
   LUNAS: { label: "Lunas", varian: "default" },
};

const columns = defineColumns<DaftarUlangOdsRow>()([
   {
      id: "pendaftar",
      header: "pendaftar",
      cell: ({ row }) => (
         <div className="min-w-48">
            <div className="font-medium text-foreground">{row.original.nama_mahasiswa}</div>
            <div className="text-sm text-muted-foreground font-mono tabular-nums">{row.original.kode_pendaftar}</div>
         </div>
      ),
   },
   {
      id: "kontak",
      header: "kontak",
      cell: ({ row }) => (
         <AksiKontak
            nama={row.original.nama_mahasiswa}
            handphone={row.original.handphone}
            telepon={row.original.telepon}
            email={row.original.email}
         />
      ),
   },
   { accessorKey: "prodi", header: "program studi" },
   {
      accessorKey: "dikonfirmasi_pada",
      header: "konfirmasi",
      cell: ({ getValue }) => <span className="whitespace-nowrap">{getValue() ? formatTanggalID(String(getValue())) : "-"}</span>,
   },
   {
      id: "status",
      header: "pembayaran",
      cell: ({ row }) => {
         const s = STATUS[row.original.status];
         return <Badge variant={s.varian}>{s.label}</Badge>;
      },
   },
   {
      accessorKey: "nim",
      header: "NIM",
      cell: ({ getValue }) => <span className="font-mono tabular-nums">{String(getValue() ?? "-")}</span>,
   },
   {
      id: "aksi",
      header: "aksi",
      cell: ({ row }) => (
         <Button variant="outline" size="sm" asChild>
            <Link to={`/pendaftar/detail/${row.original.id}`}>
               <Eye aria-hidden /> Detail
            </Link>
         </Button>
      ),
   },
]);

/** Pendaftar ODS yang sudah konfirmasi daftar ulang. Verifikasi berkas daftar ulang menyusul (fase 2). */
export default function TabDaftarUlang({ params, filter }: Readonly<PropsTabOds>) {
   return (
      <div className="flex flex-col gap-3">
         <p className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            Verifikasi berkas daftar ulang akan tersedia setelah unggah berkas daftar ulang dibuka di portal pendaftar.
         </p>
         <CardTable
            skeletonName="one_day_service_daftar_ulang"
            title="Daftar Ulang"
            endpoint={`${endpoint}/daftar-ulang`}
            columns={columns}
            params={params}
            searchNode={filter()}
         />
      </div>
   );
}
