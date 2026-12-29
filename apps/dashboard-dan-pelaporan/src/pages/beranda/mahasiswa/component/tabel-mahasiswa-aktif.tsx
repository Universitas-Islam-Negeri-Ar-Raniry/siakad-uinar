import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState } from "react";
import { formatAngka, formatDesimal } from "../../utils";
import { urutkan, type ProdiMahasiswa } from "../utils";
import BarisTooltip from "./baris-tooltip";
import KepalaUrut, { type Urutan } from "./kepala-urut";

const BARIS_PER_MUAT = 10;

type Kolom = { kunci: string; judul: string; keterangan?: string; ambil: (prodi: ProdiMahasiswa) => number | null; desimal?: boolean };

const status = (id: string, judul: string, keterangan: string): Kolom => ({
   kunci: `status-${id}`,
   judul,
   keterangan,
   ambil: (prodi) => prodi.status[id] ?? 0,
});

const JUMLAH: Kolom = { kunci: "jumlah", judul: "Jumlah", keterangan: "Aktif ditambah tanpa perwalian", ambil: (prodi) => prodi.jumlah };
const STATUS: Kolom[] = [
   status("A", "A", "Aktif"),
   status("G", "G", "Sedang Double Degree"),
   status("M", "KM", "Kampus Merdeka"),
   status("U", "U", "Menunggu Ujian"),
   { kunci: "tanpa-status", judul: "TP", keterangan: "Tanpa Perwalian, belum ada status semester", ambil: (prodi) => prodi.tanpa_status },
   status("N", "N", "Non Aktif"),
   status("C", "C", "Cuti"),
];
const LULUS: Kolom = { kunci: "lulus", judul: "Lulus", ambil: (prodi) => prodi.lulus };
const RERATA: Kolom[] = [
   { kunci: "ips", judul: "IPS", keterangan: "Indeks Prestasi Semester", ambil: (prodi) => prodi.ips, desimal: true },
   { kunci: "ipk", judul: "IPK", keterangan: "Indeks Prestasi Kumulatif", ambil: (prodi) => prodi.ipk, desimal: true },
];
const KOLOM = [JUMLAH, ...STATUS, LULUS, ...RERATA];

export default function TabelMahasiswaAktif({ data }: Readonly<{ data: ProdiMahasiswa[] }>) {
   const [urutan, setUrutan] = useState<Urutan>({ kunci: "jumlah", arah: "turun" });
   const [batas, setBatas] = useState(BARIS_PER_MUAT);

   if (data.length === 0) return <p className="text-muted-foreground">Belum ada mahasiswa pada periode ini.</p>;

   const kolomUrut = KOLOM.find(({ kunci }) => kunci === urutan.kunci);
   const baris = urutkan(data, (prodi) => (kolomUrut ? kolomUrut.ambil(prodi) : prodi.nama), urutan.arah);
   const kepala = ({ kunci, judul, keterangan }: Kolom, rowSpan?: number) => (
      <KepalaUrut key={kunci} kunci={kunci} judul={judul} keterangan={keterangan} urutan={urutan} onUrutkan={setUrutan} rowSpan={rowSpan} />
   );

   return (
      <>
         <div className="overflow-hidden rounded-lg border">
            <Table className="[&_td]:border-r [&_td:last-child]:border-r-0 [&_th]:border-r [&_tr>th:last-child]:border-r-0">
               <TableHeader className="bg-muted/50">
                  <TableRow>
                     <KepalaUrut
                        kunci="nama"
                        judul="Program Studi"
                        urutan={urutan}
                        onUrutkan={setUrutan}
                        teks
                        rowSpan={2}
                        className="bg-muted sm:sticky sm:left-0 sm:z-10"
                     />
                     {kepala(JUMLAH, 2)}
                     <TableHead colSpan={STATUS.length} scope="colgroup" className="h-10 text-center">
                        Status Semester
                     </TableHead>
                     {kepala(LULUS, 2)}
                     <TableHead colSpan={RERATA.length} scope="colgroup" className="h-10 text-center">
                        Rata-rata
                     </TableHead>
                  </TableRow>
                  <TableRow>{[...STATUS, ...RERATA].map((kolom) => kepala(kolom))}</TableRow>
               </TableHeader>
               <TableBody>
                  {baris.slice(0, batas).map((prodi) => (
                     <BarisTooltip
                        key={prodi.id}
                        judul={prodi.nama}
                        isi={`${formatAngka(prodi.jumlah)} mahasiswa, ${formatAngka(prodi.melebihi_batas)} melebihi batas studi`}
                     >
                        <TableCell className="bg-card min-w-44 whitespace-normal sm:sticky sm:left-0">{prodi.nama}</TableCell>
                        {KOLOM.map(({ kunci, ambil, desimal }) => {
                           const nilai = ambil(prodi);
                           return (
                              <TableCell key={kunci} className="text-right">
                                 {desimal ? formatDesimal(nilai) : formatAngka(nilai ?? 0)}
                              </TableCell>
                           );
                        })}
                     </BarisTooltip>
                  ))}
               </TableBody>
            </Table>
         </div>
         <div className="flex flex-col items-center gap-2">
            <p className="text-muted-foreground text-xs" aria-live="polite">
               Menampilkan {formatAngka(Math.min(batas, baris.length))} dari {formatAngka(baris.length)} program studi
            </p>
            {batas < baris.length && (
               <Button
                  variant="outline"
                  className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-400/10 dark:hover:text-blue-300"
                  onClick={() => setBatas((lama) => lama + BARIS_PER_MUAT)}
               >
                  Muat Lebih Banyak
               </Button>
            )}
         </div>
      </>
   );
}
