import CardTable from "@/components/card-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { ClipboardPen } from "lucide-react";
import { useState } from "react";
import { endpoint, type PesertaSeleksiRow, type PropsTabOds, type StatusSeleksi, type TahapanPeserta } from "../utils";
import AksiKontak from "./aksi-kontak";
import DialogNilai from "./dialog-nilai";

const STATUS: Record<StatusSeleksi, { label: string; varian: "default" | "secondary" | "outline" }> = {
   BELUM_ADA_JADWAL: { label: "Jadwal belum diatur", varian: "outline" },
   BELUM_DIISI: { label: "Belum ikut", varian: "secondary" },
   SEBAGIAN: { label: "Sebagian", varian: "secondary" },
   LENGKAP: { label: "Sudah ikut", varian: "default" },
};

const ringkasNilai = (t: TahapanPeserta) => {
   if (t.hadir === null) return "-";
   if (!t.hadir) return "Tidak hadir";
   return t.bernilai ? (t.nilai === null ? "Hadir, nilai belum diisi" : String(t.nilai)) : "Hadir";
};

const buatKolom = (onPilih: (row: PesertaSeleksiRow) => void) =>
   defineColumns<PesertaSeleksiRow>()([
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
      { accessorKey: "jenis_program", header: "jenis program" },
      {
         id: "status_seleksi",
         header: "status seleksi",
         cell: ({ row }) => {
            const s = STATUS[row.original.status_seleksi];
            return <Badge variant={s.varian}>{s.label}</Badge>;
         },
      },
      {
         id: "nilai",
         header: "nilai per tahapan",
         cell: ({ row }) =>
            row.original.tahapan.length === 0 ? (
               "-"
            ) : (
               <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
                  {row.original.tahapan.map((t) => (
                     <div key={t.id_jadwal} className="contents">
                        <dt className="text-muted-foreground">{t.nama}</dt>
                        <dd className="tabular-nums">{ringkasNilai(t)}</dd>
                     </div>
                  ))}
               </dl>
            ),
      },
      {
         id: "aksi",
         header: "aksi",
         cell: ({ row }) => (
            <Button variant="outline" size="sm" disabled={row.original.tahapan.length === 0} onClick={() => onPilih(row.original)}>
               <ClipboardPen aria-hidden /> {row.original.terkunci ? "Lihat nilai" : "Input nilai"}
            </Button>
         ),
      },
   ]);

/** Peserta seleksi ODS: berkas sudah terverifikasi; admin mencatat kehadiran dan nilai hasil tes. */
export default function TabPesertaSeleksi({ params, filter }: Readonly<PropsTabOds>) {
   const [dipilih, setDipilih] = useState<PesertaSeleksiRow | null>(null);
   const [columns] = useState(() => buatKolom(setDipilih));
   return (
      <>
         <CardTable
            skeletonName="one_day_service_peserta_seleksi"
            title="Peserta Seleksi"
            endpoint={`${endpoint}/peserta-seleksi`}
            columns={columns}
            params={params}
            searchNode={filter()}
         />
         <DialogNilai peserta={dipilih} open={dipilih !== null} onOpenChange={(open) => !open && setDipilih(null)} />
      </>
   );
}
