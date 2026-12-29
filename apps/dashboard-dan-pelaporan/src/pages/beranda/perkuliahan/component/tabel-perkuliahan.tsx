import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useState } from "react";
import BarisTooltip from "../../component/baris-tooltip";
import KepalaUrut, { type Urutan } from "../../component/kepala-urut";
import MuatLebihBanyak, { BARIS_PER_MUAT } from "../../component/muat-lebih-banyak";
import { formatAngka, formatDesimal, urutkan } from "../../utils";
import { persenIndikator, teksPersen, tingkatPersen, type KunciIndikator, type ProdiPerkuliahan } from "../utils";

const KOLOM: { kunci: KunciIndikator; judul: string }[] = [
   { kunci: "kelas", judul: "Kelas" },
   { kunci: "pembelajaran", judul: "Pembelajaran" },
   { kunci: "materi", judul: "Materi" },
   { kunci: "presensi_mahasiswa", judul: "Presensi Mhs Lengkap" },
   { kunci: "presensi_dosen", judul: "Presensi Dosen Lengkap" },
   { kunci: "kehadiran", judul: "Kehadiran Mhs" },
];

const WARNA_SKOR = {
   baik: "bg-blue-100 text-blue-800 dark:bg-blue-400/15 dark:text-blue-300",
   cukup: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
   rendah: "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300",
};

export default function TabelPerkuliahan({ data }: Readonly<{ data: ProdiPerkuliahan[] }>) {
   const [urutan, setUrutan] = useState<Urutan>({ kunci: "skor", arah: "turun" });
   const [batas, setBatas] = useState(BARIS_PER_MUAT);

   if (data.length === 0) return <p className="text-muted-foreground">Belum ada sesi perkuliahan pada periode ini.</p>;

   const kolomUrut = KOLOM.find(({ kunci }) => kunci === urutan.kunci);
   const ambil = (prodi: ProdiPerkuliahan) => {
      if (kolomUrut) return persenIndikator(prodi[kolomUrut.kunci]);
      return urutan.kunci === "nama" ? prodi.nama : prodi.skor;
   };
   const kepala = { urutan, onUrutkan: setUrutan };

   return (
      <>
         <div className="overflow-hidden rounded-lg border">
            <Table className="[&_:is(td,th)]:border-r [&_:is(td,th):last-child]:border-r-0">
               <TableHeader className="bg-muted/50">
                  <TableRow>
                     <KepalaUrut {...kepala} kunci="nama" judul="Program Studi" teks className="bg-muted sm:sticky sm:left-0 sm:z-10" />
                     <KepalaUrut {...kepala} kunci="skor" judul="Skor" />
                     {KOLOM.map(({ kunci, judul }) => (
                        <KepalaUrut
                           {...kepala}
                           key={kunci}
                           kunci={kunci}
                           judul={judul}
                           className="[&>button]:text-right [&>button]:whitespace-normal"
                        />
                     ))}
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {urutkan(data, ambil, urutan.arah)
                     .slice(0, batas)
                     .map((prodi) => (
                        <BarisTooltip
                           key={prodi.id}
                           judul={prodi.nama}
                           isi={`${formatAngka(prodi.kelas.nilai)} dari ${formatAngka(prodi.kelas.total)} kelas dan ${formatAngka(prodi.pembelajaran.nilai)} dari ${formatAngka(prodi.pembelajaran.total)} sesi terlaksana`}
                        >
                           <TableCell className="bg-card min-w-44 whitespace-normal sm:sticky sm:left-0">{prodi.nama}</TableCell>
                           <TableCell className="text-right">
                              <Badge className={cn("tabular-nums", WARNA_SKOR[tingkatPersen(prodi.skor)])}>
                                 {formatDesimal(prodi.skor)}
                              </Badge>
                           </TableCell>
                           {KOLOM.map(({ kunci }) => (
                              <TableCell key={kunci} className="text-right">
                                 {teksPersen(persenIndikator(prodi[kunci]))}
                              </TableCell>
                           ))}
                        </BarisTooltip>
                     ))}
               </TableBody>
            </Table>
         </div>
         <MuatLebihBanyak tampil={batas} total={data.length} onMuat={() => setBatas((lama) => lama + BARIS_PER_MUAT)} />
      </>
   );
}
