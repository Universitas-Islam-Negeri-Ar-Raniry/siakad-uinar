import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { InfoGrafikData, Item } from "../../types";
import { formatAngka, persenDari, teksPersen } from "../../utils";
import { nadaPerbandingan, susunTabel, teksAsal, type BarisAngka } from "./susun";

const LABEL_UNIVERSITAS = "UIN Ar-Raniry Banda Aceh";

const KELAS_NADA = {
   naik: "bg-emerald-700 text-white",
   turun: "bg-red-700 text-white",
   kosong: "bg-muted text-muted-foreground",
} as const;

function Angka({ nilai, persen }: Readonly<{ nilai: number; persen?: number | null }>) {
   return (
      <TableCell className="text-right align-top tabular-nums">
         {formatAngka(nilai)}
         {persen !== undefined && <div className="text-muted-foreground text-xs">{teksPersen(persen)}</div>}
      </TableCell>
   );
}

function Perbandingan({ angka }: Readonly<{ angka: Pick<BarisAngka, "mahasiswa" | "mahasiswa_lalu"> }>) {
   const persen = persenDari(angka.mahasiswa, angka.mahasiswa_lalu);
   const nada = nadaPerbandingan(persen);
   return (
      <TableCell className="align-top">
         <Badge className={KELAS_NADA[nada]}>{persen === null ? "Tidak ada data" : teksPersen(persen)}</Badge>
      </TableCell>
   );
}

function SelAngka({ angka }: Readonly<{ angka: BarisAngka }>) {
   return (
      <>
         <Angka nilai={angka.peminat} />
         <Angka nilai={angka.pendaftar} persen={persenDari(angka.pendaftar, angka.peminat + angka.pendaftar)} />
         <Angka nilai={angka.lulus} persen={persenDari(angka.lulus, angka.pendaftar)} />
         <Angka nilai={angka.daftar_ulang} persen={persenDari(angka.daftar_ulang, angka.lulus)} />
         <Angka nilai={angka.mahasiswa} />
         <Angka nilai={angka.mahasiswa_lalu} />
         <Perbandingan angka={angka} />
      </>
   );
}

type Props = { data: InfoGrafikData; asal: Map<string, Item[]> | null; judulAsal: string };

export function TabelProdi({ data, asal, judulAsal }: Readonly<Props>) {
   const [tertutup, setTertutup] = useState<Set<string>>(new Set());
   const { universitas, fakultas } = susunTabel(data);

   const lipat = (id: string) =>
      setTertutup((lama) => {
         const baru = new Set(lama);
         if (!baru.delete(id)) baru.add(id);
         return baru;
      });

   return (
      <div className="overflow-x-auto">
         <Table>
            <TableHeader>
               <TableRow>
                  <TableHead className="min-w-56">Fakultas / Program studi</TableHead>
                  <TableHead className="text-right">Peminat</TableHead>
                  <TableHead className="text-right">Pendaftar</TableHead>
                  <TableHead className="text-right">Lulus</TableHead>
                  <TableHead className="text-right">Daftar ulang</TableHead>
                  <TableHead className="text-right">Mahasiswa</TableHead>
                  <TableHead className="text-right">{`Mahasiswa ${data.pembanding.label}`}</TableHead>
                  <TableHead>Perbandingan</TableHead>
                  <TableHead className="min-w-56">{judulAsal}</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               <TableRow className="bg-muted/50 font-semibold">
                  <TableCell className="align-top">{LABEL_UNIVERSITAS}</TableCell>
                  <SelAngka angka={universitas} />
                  <TableCell />
               </TableRow>
               {data.tanpa_pilihan.peminat + data.tanpa_pilihan.pendaftar > 0 && (
                  <TableRow>
                     <TableCell className="align-top italic">Tanpa pilihan prodi</TableCell>
                     <Angka nilai={data.tanpa_pilihan.peminat} />
                     <Angka
                        nilai={data.tanpa_pilihan.pendaftar}
                        persen={persenDari(data.tanpa_pilihan.pendaftar, data.tanpa_pilihan.peminat + data.tanpa_pilihan.pendaftar)}
                     />
                     <Angka nilai={data.tanpa_pilihan.lulus} persen={persenDari(data.tanpa_pilihan.lulus, data.tanpa_pilihan.pendaftar)} />
                     <Angka
                        nilai={data.tanpa_pilihan.daftar_ulang}
                        persen={persenDari(data.tanpa_pilihan.daftar_ulang, data.tanpa_pilihan.lulus)}
                     />
                     <Angka nilai={data.tanpa_pilihan.mahasiswa} />
                     <TableCell />
                     <TableCell />
                     <TableCell />
                  </TableRow>
               )}
               {fakultas.map((f) => {
                  const terbuka = !tertutup.has(f.id);
                  return [
                     <TableRow key={`f-${f.id}`} className="font-semibold">
                        <TableCell className="align-top">
                           <button
                              type="button"
                              className="flex items-center gap-1 text-left"
                              aria-expanded={terbuka}
                              aria-label={`${terbuka ? "Tutup" : "Buka"} ${f.nama}`}
                              onClick={() => lipat(f.id)}
                           >
                              {terbuka ? <ChevronDown className="size-4 shrink-0" /> : <ChevronRight className="size-4 shrink-0" />}
                              {f.nama}
                           </button>
                        </TableCell>
                        <SelAngka angka={f.angka} />
                        <TableCell />
                     </TableRow>,
                     ...(terbuka
                        ? f.prodi.map((p) => (
                             <TableRow key={`p-${p.id}`}>
                                <TableCell className="pl-8 align-top">{p.nama}</TableCell>
                                <SelAngka angka={p} />
                                <TableCell className="align-top">
                                   {asal && (
                                      <ul className="space-y-0.5 text-sm">
                                         {teksAsal(asal.get(p.id) ?? []).map((baris, i) => (
                                            <li key={i}>{baris}</li>
                                         ))}
                                      </ul>
                                   )}
                                </TableCell>
                             </TableRow>
                          ))
                        : []),
                  ];
               })}
            </TableBody>
         </Table>
      </div>
   );
}
