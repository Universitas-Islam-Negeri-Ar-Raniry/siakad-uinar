import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChartLine, Download, Menu, Table2 } from "lucide-react";
import { useState } from "react";
import Grafik from "../../component/grafik";
import Info from "../../component/info";
import KartuBagian from "../../component/kartu-bagian";
import { langkahSumbu } from "../../mahasiswa/utils";
import { formatAngka, skalaSumbu, type TahapPenerimaan } from "../../utils";
import { TAHAP } from "../utils";

type Props = { tahap: TahapPenerimaan; periode: string };

const MERAH = "var(--destructive)";

function unduhCsv(baris: { label: string; jumlah: number }[], periode: string) {
   const isi = ["Tahap,Jumlah", ...baris.map(({ label, jumlah }) => `${label},${jumlah}`)].join("\n");
   const url = URL.createObjectURL(new Blob([isi], { type: "text/csv" }));
   const tautan = document.createElement("a");
   tautan.href = url;
   tautan.download = `penerimaan-mahasiswa-baru-${periode.toLowerCase().replaceAll(" ", "-")}.csv`;
   tautan.click();
   URL.revokeObjectURL(url);
}

export default function KartuStatistik({ tahap, periode }: Readonly<Props>) {
   const [tabel, setTabel] = useState(false);
   const baris = TAHAP.map((item) => ({ ...item, jumlah: tahap[item.kunci] }));
   const nilai = baris.map(({ jumlah }) => jumlah);

   return (
      <KartuBagian
         judul="Statistik Penerimaan Mahasiswa Baru"
         info="Ringkasan jumlah calon mahasiswa pada setiap tahap PMB (Peminat, Pendaftar, Diterima Prodi, Daftar Ulang) pada periode yang dipilih. Grafik menampilkan tren jumlah di tiap tahap."
         periode={periode}
      >
         <dl className="grid grid-cols-2 gap-y-4 sm:grid-cols-4 sm:divide-x">
            {baris.map(({ kunci, label, info, jumlah }) => (
               <div key={kunci} className="flex flex-col gap-1 sm:px-4 sm:first:pl-0">
                  <dt className="text-muted-foreground flex items-center gap-1.5">
                     {label}
                     <Info tentang={label} isi={info} />
                  </dt>
                  <dd className="text-2xl font-bold tabular-nums">{formatAngka(jumlah)}</dd>
               </div>
            ))}
         </dl>
         {nilai.some((jumlah) => jumlah > 0) ? (
            <div className="flex flex-col">
               <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                     <Button variant="ghost" size="icon-sm" className="self-end" aria-label="Menu grafik">
                        <Menu />
                     </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-auto">
                     <DropdownMenuItem onSelect={() => setTabel((lama) => !lama)}>
                        {tabel ? <ChartLine /> : <Table2 />}
                        {tabel ? "Lihat sebagai grafik" : "Lihat sebagai tabel"}
                     </DropdownMenuItem>
                     <DropdownMenuItem onSelect={() => unduhCsv(baris, periode)}>
                        <Download />
                        Unduh CSV
                     </DropdownMenuItem>
                  </DropdownMenuContent>
               </DropdownMenu>
               {tabel ? (
                  <Table>
                     <TableHeader>
                        <TableRow>
                           <TableHead>Tahap</TableHead>
                           <TableHead className="text-right">Jumlah</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                        {baris.map(({ kunci, label, jumlah }) => (
                           <TableRow key={kunci}>
                              <TableCell>{label}</TableCell>
                              <TableCell className="text-right tabular-nums">{formatAngka(jumlah)}</TableCell>
                           </TableRow>
                        ))}
                     </TableBody>
                  </Table>
               ) : (
                  <>
                     <Grafik
                        jenis="line"
                        tinggi={340}
                        series={[{ name: periode, data: nilai }]}
                        kategori={baris.map(({ label }) => label.split(" "))}
                        label={`Jumlah calon mahasiswa per tahap. ${baris.map((item) => `${item.label}: ${formatAngka(item.jumlah)}`).join("; ")}.`}
                        formatNilai={formatAngka}
                        options={{
                           colors: [MERAH],
                           legend: { show: false },
                           grid: { borderColor: "var(--border)", padding: { top: 8, left: 24, right: 24 } },
                           markers: { size: 5, strokeColors: "var(--card)", strokeWidth: 2, hover: { size: 7 } },
                           dataLabels: {
                              enabled: true,
                              offsetY: -10,
                              formatter: (isi) => formatAngka(Number(isi)),
                              background: { enabled: false },
                              style: { fontSize: "12px", fontWeight: 600, colors: ["var(--foreground)"] },
                           },
                           yaxis: {
                              ...skalaSumbu(nilai, langkahSumbu(Math.max(...nilai))),
                              title: { text: "Jumlah Pendaftar", style: { fontWeight: 500 } },
                              labels: { formatter: formatAngka },
                           },
                           tooltip: {
                              x: { formatter: (_, konteks) => baris[konteks?.dataPointIndex ?? -1]?.label ?? "" },
                              y: { formatter: (isi) => `${formatAngka(isi)} orang` },
                           },
                        }}
                     />
                     <p className="flex items-center justify-center gap-2">
                        <span className="bg-destructive size-2.5 rounded-full" aria-hidden="true" />
                        {periode}
                     </p>
                  </>
               )}
            </div>
         ) : (
            <p className="text-muted-foreground">Belum ada calon mahasiswa pada periode ini.</p>
         )}
      </KartuBagian>
   );
}
