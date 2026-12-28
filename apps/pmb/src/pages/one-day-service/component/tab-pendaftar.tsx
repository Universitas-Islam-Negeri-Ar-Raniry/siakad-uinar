import CardTable from "@/components/card-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { queryClient } from "@/hooks/queryClient";
import { defineColumns } from "@/lib/define-columns";
import { labelStatusVerifikasiBerkas } from "@/pages/pendaftar/utils";
import { FileCheck, FileClock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { endpoint, URL_RINGKASAN, type PendaftarOdsRow, type PropsTabOds, type StatusVerifikasiPendaftar } from "../utils";
import AksiKontak from "./aksi-kontak";
import DialogBerkas from "./dialog-berkas";

const URL_PENDAFTAR = `${endpoint}/pendaftar`;

type Verifikasi = "BELUM" | "SUDAH";

const SUB_TAB = [
   { value: "BELUM", label: "Belum diverifikasi", Ikon: FileClock },
   { value: "SUDAH", label: "Sudah diverifikasi", Ikon: ShieldCheck },
] as const;

const VARIAN_VERIFIKASI: Record<StatusVerifikasiPendaftar, "default" | "destructive" | "secondary" | "outline"> = {
   BELUM_FINALISASI: "outline",
   PERLU_VERIFIKASI: "secondary",
   MENUNGGU_PERBAIKAN: "destructive",
   TERVERIFIKASI: "default",
};

function TombolVerifikasi({ row, onPilih }: { row: PendaftarOdsRow; onPilih: (row: PendaftarOdsRow) => void }) {
   const belumFinal = row.status_verifikasi === "BELUM_FINALISASI";
   const tombol = (
      <Button variant="outline" size="sm" disabled={belumFinal} onClick={() => onPilih(row)}>
         <FileCheck aria-hidden /> Verifikasi berkas
      </Button>
   );

   if (!belumFinal) return tombol;

   return (
      <Tooltip>
         <TooltipTrigger asChild>
            {/* Tombol nonaktif tidak memicu event pointer; pembungkus menjaga tooltip tetap muncul. */}
            <span tabIndex={0}>{tombol}</span>
         </TooltipTrigger>
         <TooltipContent>Pendaftar belum finalisasi data.</TooltipContent>
      </Tooltip>
   );
}

const buatKolom = (onPilih: (row: PendaftarOdsRow) => void) =>
   defineColumns<PendaftarOdsRow>()([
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
            <div className="flex min-w-48 flex-col gap-1.5">
               <AksiKontak
                  nama={row.original.nama_mahasiswa}
                  handphone={row.original.handphone}
                  telepon={row.original.telepon}
                  email={row.original.email}
               />
               <div className="text-sm text-muted-foreground">
                  <div className="tabular-nums">{row.original.handphone || row.original.telepon || "-"}</div>
                  <div className="truncate">{row.original.email || "-"}</div>
               </div>
            </div>
         ),
      },
      { accessorKey: "periode", header: "periode pendaftaran" },
      {
         id: "status_verifikasi",
         header: "verifikasi berkas",
         cell: ({ row }) => (
            <Badge variant={VARIAN_VERIFIKASI[row.original.status_verifikasi]}>
               {labelStatusVerifikasiBerkas[row.original.status_verifikasi]}
            </Badge>
         ),
      },
      { id: "aksi", header: "aksi", cell: ({ row }) => <TombolVerifikasi row={row.original} onPilih={onPilih} /> },
   ]);

/** Pendaftar ODS (aktif dan sudah bayar formulir); fokus verifikasi berkas administrasi. */
export default function TabPendaftar({ params, filter }: Readonly<PropsTabOds>) {
   const [verifikasi, setVerifikasi] = useState<Verifikasi>("BELUM");
   const [dipilih, setDipilih] = useState<PendaftarOdsRow | null>(null);
   const [columns] = useState(() => buatKolom(setDipilih));

   const tutup = (open: boolean) => {
      if (open) return;
      setDipilih(null);
      // Status verifikasi di tabel ikut berubah setelah berkas diperiksa; baris bisa pindah sub-tab.
      void queryClient.invalidateQueries({ queryKey: [URL_PENDAFTAR] });
      void queryClient.invalidateQueries({ queryKey: [URL_RINGKASAN] });
   };

   return (
      <div className="flex flex-col gap-3">
         <Tabs value={verifikasi} onValueChange={(v) => setVerifikasi(v as Verifikasi)}>
            <TabsList variant="line" aria-label="Status verifikasi berkas">
               {SUB_TAB.map(({ value, label, Ikon }) => (
                  <TabsTrigger key={value} value={value}>
                     <Ikon aria-hidden />
                     {label}
                  </TabsTrigger>
               ))}
            </TabsList>
         </Tabs>
         <CardTable
            skeletonName="one_day_service_pendaftar"
            title={verifikasi === "SUDAH" ? "Pendaftar sudah diverifikasi" : "Pendaftar belum diverifikasi"}
            endpoint={URL_PENDAFTAR}
            columns={columns}
            params={{ ...params, verifikasi }}
            searchNode={filter()}
         />
         <DialogBerkas pendaftar={dipilih} open={dipilih !== null} onOpenChange={tutup} />
      </div>
   );
}
