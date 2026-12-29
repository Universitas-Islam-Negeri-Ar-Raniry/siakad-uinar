import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { useState } from "react";
import { formatAngka, urutkan } from "../../utils";
import type { ProdiPrestasi } from "../utils";
import BarisTooltip from "../../component/baris-tooltip";
import KepalaUrut, { type Urutan } from "../../component/kepala-urut";

/** Id sesuai tabel `tingkat_prestasi`. */
const TINGKAT = [
   { id: "2", judul: "Kecamatan" },
   { id: "3", judul: "Kabupaten/Kota" },
   { id: "4", judul: "Provinsi" },
   { id: "5", judul: "Nasional" },
   { id: "6", judul: "Internasional" },
];

export default function TabelPrestasi({ data }: Readonly<{ data: ProdiPrestasi[] }>) {
   const [urutan, setUrutan] = useState<Urutan>({ kunci: "total", arah: "turun" });

   if (data.length === 0) return <p className="text-muted-foreground">Belum ada prestasi yang divalidasi pada periode ini.</p>;

   const ambil = (prodi: ProdiPrestasi) => {
      if (urutan.kunci === "nama") return prodi.nama;
      return urutan.kunci === "total" ? prodi.total : (prodi.tingkat[urutan.kunci] ?? 0);
   };

   return (
      <div className="overflow-hidden rounded-lg border">
         <Table>
            <TableHeader className="bg-muted/50">
               <TableRow>
                  <KepalaUrut kunci="nama" judul="Program Studi" urutan={urutan} onUrutkan={setUrutan} teks />
                  {TINGKAT.map(({ id, judul }) => (
                     <KepalaUrut key={id} kunci={id} judul={judul} urutan={urutan} onUrutkan={setUrutan} />
                  ))}
                  <KepalaUrut kunci="total" judul="Grand Total" urutan={urutan} onUrutkan={setUrutan} />
               </TableRow>
            </TableHeader>
            <TableBody>
               {urutkan(data, ambil, urutan.arah).map((prodi) => (
                  <BarisTooltip
                     key={prodi.id}
                     judul={prodi.nama}
                     isi={`${formatAngka(prodi.total)} prestasi oleh ${formatAngka(prodi.mahasiswa)} mahasiswa`}
                  >
                     <TableCell className="min-w-44 whitespace-normal">
                        <span className="block font-semibold">{prodi.nama}</span>
                        <span className="text-muted-foreground text-xs">{formatAngka(prodi.mahasiswa)} mahasiswa</span>
                     </TableCell>
                     {TINGKAT.map(({ id }) => (
                        <TableCell key={id} className="text-right">
                           {prodi.tingkat[id] ? formatAngka(prodi.tingkat[id]) : "-"}
                        </TableCell>
                     ))}
                     <TableCell className="text-right font-bold">{formatAngka(prodi.total)}</TableCell>
                  </BarisTooltip>
               ))}
            </TableBody>
         </Table>
      </div>
   );
}
