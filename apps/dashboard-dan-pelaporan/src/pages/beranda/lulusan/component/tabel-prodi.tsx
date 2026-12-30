import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Download } from "lucide-react";
import { useState } from "react";
import BarisTooltip from "../../component/baris-tooltip";
import KartuBagian from "../../component/kartu-bagian";
import KepalaUrut, { type Urutan } from "../../component/kepala-urut";
import { unduhCsv } from "../../csv";
import { formatAngka, formatDesimal, semesterKeTahun, urutkan } from "../../utils";
import { persenDari, type DetailLulusan, type DetailTracer, type Kesesuaian } from "../utils";

const WARNA: Record<Kesesuaian, string> = {
   "Sangat Sesuai": "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
   Sesuai: "bg-blue-100 text-blue-800 dark:bg-blue-400/15 dark:text-blue-300",
   "Cukup Sesuai": "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
   "Kurang Sesuai": "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-300",
   "Tidak Sesuai": "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300",
};
const TANPA_DATA = "bg-muted text-muted-foreground";

/** Baris yang terlihat tanpa menggulir; sisanya tidak ikut direkam sebagai skeleton. */
const BARIS_TERLIHAT = 6;

type Props = { data: DetailLulusan; tracer: DetailTracer };

export default function TabelProdi({ data, tracer }: Readonly<Props>) {
   const [urutan, setUrutan] = useState<Urutan>({ kunci: "jumlah", arah: "turun" });

   const baris = data.per_prodi.map((prodi) => {
      const isian = tracer.per_prodi[prodi.id];
      return {
         ...prodi,
         pengisian: isian ? persenDari(isian.responden, prodi.jumlah) : null,
         masa_studi: semesterKeTahun(prodi.rerata_masa_studi),
         waktu_tunggu: isian?.rerata_bulan ?? null,
         kesesuaian: isian?.kesesuaian.persen ?? null,
         kategori: isian?.kesesuaian.kategori ?? null,
      };
   });
   type Baris = (typeof baris)[number];

   const ambil = (prodi: Baris) => {
      const nilai: Record<string, number | null> = {
         jumlah: prodi.jumlah,
         pengisian: prodi.pengisian,
         ipk: prodi.rerata_ipk,
         masa_studi: prodi.masa_studi,
         waktu_tunggu: prodi.waktu_tunggu,
         kesesuaian: prodi.kesesuaian,
      };
      return urutan.kunci === "nama" ? prodi.nama : nilai[urutan.kunci];
   };

   const unduh = () =>
      unduhCsv(`status-lulusan-program-studi-${data.tahun}`, [
         [
            "Program Studi",
            "Jumlah Lulusan",
            "Status Pengisian (%)",
            "IPK Lulusan",
            "Masa Studi (Thn)",
            "Waktu Tunggu (Bln)",
            "Kesesuaian Bidang Kerja (%)",
            "Kategori Kesesuaian",
         ],
         ...urutkan(baris, ambil, urutan.arah).map((prodi) => [
            prodi.nama,
            prodi.jumlah,
            prodi.pengisian,
            prodi.rerata_ipk,
            prodi.masa_studi,
            prodi.waktu_tunggu,
            prodi.kesesuaian,
            prodi.kategori,
         ]),
      ]);

   return (
      <KartuBagian
         judul="Status Lulusan Program Studi"
         info="IPK dan masa studi adalah rerata lulusan setiap prodi. Status pengisian, waktu tunggu, dan kesesuaian bidang kerja berasal dari tracer study."
         periode={`Tahun Selesai ${data.tahun}`}
         aksi={
            <Button variant="outline" size="sm" onClick={unduh} disabled={baris.length === 0}>
               <Download />
               Download Data
            </Button>
         }
      >
         {baris.length === 0 ? (
            <p className="text-muted-foreground">Belum ada lulusan pada tahun akademik {data.tahun}.</p>
         ) : (
            <div
               role="region"
               aria-label="Tabel status lulusan program studi"
               tabIndex={0}
               className="focus-visible:ring-ring/50 rounded-lg outline-none focus-visible:ring-3 [&_[data-slot=table-container]]:max-h-150 [&_[data-slot=table-container]]:overflow-y-auto [&_[data-slot=table-container]]:rounded-lg [&_[data-slot=table-container]]:border [&_[data-slot=table-container]]:[scrollbar-width:thin]"
            >
               <Table className="border-separate border-spacing-0 [&_:is(th,td)]:border-b [&_:is(th,td):not(:last-child)]:border-r [&_tbody_tr:last-child_td]:border-b-0">
                  <TableHeader className="[&_th]:bg-muted sticky top-0 z-10">
                     <TableRow>
                        <TableHead className="h-10 w-12 text-center">No</TableHead>
                        <KepalaUrut kunci="nama" judul="Program Studi" urutan={urutan} onUrutkan={setUrutan} teks />
                        <KepalaUrut kunci="pengisian" judul="Status Pengisian" urutan={urutan} onUrutkan={setUrutan} />
                        <KepalaUrut kunci="ipk" judul="IPK Lulusan" urutan={urutan} onUrutkan={setUrutan} />
                        <KepalaUrut kunci="masa_studi" judul="Masa Studi (Thn)" urutan={urutan} onUrutkan={setUrutan} />
                        <KepalaUrut kunci="waktu_tunggu" judul="Waktu Tunggu (Bln)" urutan={urutan} onUrutkan={setUrutan} />
                        <KepalaUrut kunci="kesesuaian" judul="Kesesuaian Bidang Kerja" urutan={urutan} onUrutkan={setUrutan} />
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {urutkan(baris, ambil, urutan.arah).map((prodi, i) => (
                        <BarisTooltip
                           key={prodi.id}
                           judul={prodi.nama}
                           isi={`${formatAngka(prodi.jumlah)} lulusan; IPK dari ${formatAngka(prodi.terhitung_ipk)} orang, masa studi dari ${formatAngka(prodi.terhitung)} orang`}
                           tanpaSkeleton={i >= BARIS_TERLIHAT}
                        >
                           <TableCell className="text-center">{i + 1}</TableCell>
                           <TableCell className="min-w-52 whitespace-normal">
                              <span className="block font-semibold">{prodi.nama}</span>
                              <span className="text-muted-foreground text-xs">{formatAngka(prodi.jumlah)} Mahasiswa Lulus</span>
                           </TableCell>
                           <TableCell className="text-right">
                              <Badge className={prodi.pengisian === null ? TANPA_DATA : WARNA.Sesuai}>
                                 {prodi.pengisian === null ? "Belum ada data" : `${formatDesimal(prodi.pengisian)}%`}
                              </Badge>
                           </TableCell>
                           <TableCell className="text-right">{formatDesimal(prodi.rerata_ipk)}</TableCell>
                           <TableCell className="text-right">{formatDesimal(prodi.masa_studi, 1)}</TableCell>
                           <TableCell className="text-right">{formatDesimal(prodi.waktu_tunggu, 1)}</TableCell>
                           <TableCell>
                              <span className="flex items-center justify-end gap-2">
                                 {prodi.kesesuaian !== null && `${formatDesimal(prodi.kesesuaian)}%`}
                                 <Badge className={cn(prodi.kategori ? WARNA[prodi.kategori] : TANPA_DATA)}>
                                    {prodi.kategori ?? "Belum ada data"}
                                 </Badge>
                              </span>
                           </TableCell>
                        </BarisTooltip>
                     ))}
                  </TableBody>
               </Table>
            </div>
         )}
      </KartuBagian>
   );
}
