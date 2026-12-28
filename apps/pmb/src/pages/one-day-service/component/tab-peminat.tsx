import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useGetQuery } from "@/hooks/use-get-query";
import { useIsMobile } from "@/hooks/use-mobile";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber, formatTanggalID } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { ChevronLeft, ChevronRight, RotateCw, UserSearch } from "lucide-react";
import type { ReactNode } from "react";
import { LABEL_SUMBER, nomorHalaman, URL_PEMINAT, type PeminatRow } from "../utils";
import { SelAksi, SelKontak, SelNama, SelProdi } from "./sel-peminat";
import TandaDihubungi from "./tanda-dihubungi";

const PER_HALAMAN = 10;

const tanggalMasuk = (row: PeminatRow) => formatTanggalID(row.tanggal_daftar, "dd MMM yyyy");

const buatKolom = (awal: number) =>
   defineColumns<PeminatRow>()([
      {
         id: "no",
         header: "no",
         cell: ({ row }) => <span className="tabular-nums">{awal + row.index + 1}</span>,
         meta: { className: "w-12 text-center" },
      },
      { id: "nama", header: "calon peminat", cell: ({ row }) => <SelNama row={row.original} /> },
      { id: "sumber", header: "sumber", cell: ({ row }) => <Badge variant="secondary">{LABEL_SUMBER[row.original.sumber]}</Badge> },
      {
         id: "tanggal",
         header: "tgl masuk",
         cell: ({ row }) => <span className="whitespace-nowrap tabular-nums">{tanggalMasuk(row.original)}</span>,
      },
      { id: "prodi", header: "prodi diminati", cell: ({ row }) => <SelProdi row={row.original} />, meta: { className: "min-w-44" } },
      { id: "kontak", header: "kontak", cell: ({ row }) => <SelKontak row={row.original} />, meta: { className: "min-w-44" } },
      { id: "status", header: "status", cell: ({ row }) => <TandaDihubungi row={row.original} /> },
      { id: "aksi", header: "aksi", cell: ({ row }) => <SelAksi row={row.original} /> },
   ]);

function KartuPeminat({ row }: Readonly<{ row: PeminatRow }>) {
   return (
      <li className="space-y-3 rounded-lg border p-3">
         <div className="flex items-start justify-between gap-2">
            <SelNama row={row} />
            <div className="shrink-0 space-y-1 text-right">
               <Badge variant="secondary">{LABEL_SUMBER[row.sumber]}</Badge>
               <div className="text-xs text-muted-foreground tabular-nums">{tanggalMasuk(row)}</div>
            </div>
         </div>
         <SelProdi row={row} />
         <SelKontak row={row} />
         <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
            <TandaDihubungi row={row} />
            <SelAksi row={row} />
         </div>
      </li>
   );
}

function Halaman({ page, total, onUbah }: Readonly<{ page: number; total: number; onUbah: (page: number) => void }>) {
   const jumlah = Math.ceil(total / PER_HALAMAN);
   const awal = page * PER_HALAMAN;
   return (
      <div className="flex flex-wrap items-center justify-between gap-3">
         <p className="text-sm text-muted-foreground tabular-nums">
            Menampilkan {formatNumber(awal + 1)}–{formatNumber(Math.min(awal + PER_HALAMAN, total))} dari {formatNumber(total)} data calon
            peminat
         </p>
         {jumlah > 1 && (
            <nav className="flex items-center gap-1" aria-label="Halaman">
               <Button variant="outline" size="icon" disabled={page === 0} onClick={() => onUbah(page - 1)} aria-label="Halaman sebelumnya">
                  <ChevronLeft aria-hidden />
               </Button>
               {nomorHalaman(page, jumlah).map((n) => (
                  <Button
                     key={n}
                     variant={n === page ? "default" : "outline"}
                     size="icon"
                     aria-label={`Halaman ${n + 1}`}
                     aria-current={n === page ? "page" : undefined}
                     onClick={() => onUbah(n)}
                  >
                     {n + 1}
                  </Button>
               ))}
               <Button
                  variant="outline"
                  size="icon"
                  disabled={page >= jumlah - 1}
                  onClick={() => onUbah(page + 1)}
                  aria-label="Halaman berikutnya"
               >
                  <ChevronRight aria-hidden />
               </Button>
            </nav>
         )}
      </div>
   );
}

function Pesan({ judul, isi, children }: Readonly<{ judul: string; isi: string; children?: ReactNode }>) {
   return (
      <Empty className="border border-dashed">
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <UserSearch aria-hidden />
            </EmptyMedia>
            <EmptyTitle>{judul}</EmptyTitle>
            <EmptyDescription>{isi}</EmptyDescription>
         </EmptyHeader>
         {children}
      </Empty>
   );
}

/** Calon peminat ODS: belum bayar formulir atau akun nonaktif. Tabel di layar lebar, daftar kartu di mobile. */
export default function TabPeminat({
   params,
   terfilter,
   filter,
}: Readonly<{ params: Record<string, string>; terfilter: boolean; filter: ReactNode }>) {
   const mobile = useIsMobile();
   const { results, total, isLoading, error, refetch, page, setPage } = useGetQuery<PeminatRow>({
      endpoint: URL_PEMINAT,
      params,
      initialPageSize: PER_HALAMAN,
   });

   const jumlahHalaman = Math.ceil(total / PER_HALAMAN);
   // Baris bisa berkurang setelah ditandai dihubungi; pindah ke halaman terakhir yang masih ada.
   if (!isLoading && total > 0 && page >= jumlahHalaman) setPage(jumlahHalaman - 1);

   const isi = () => {
      if (error) {
         return (
            <Pesan judul="Data gagal dimuat" isi="Periksa koneksi, lalu coba lagi.">
               <Button variant="outline" size="sm" onClick={() => refetch()}>
                  <RotateCw aria-hidden /> Muat ulang
               </Button>
            </Pesan>
         );
      }
      if (total === 0) {
         return terfilter ? (
            <Pesan judul="Tidak ada yang cocok" isi="Ubah kata kunci atau reset filter untuk melihat data lain." />
         ) : (
            <Pesan judul="Belum ada calon peminat" isi="Calon peminat dari portal atau yang ditambahkan admin akan tampil di sini." />
         );
      }
      return (
         <>
            {mobile ? (
               <ul className="space-y-3">
                  {results.map((row) => (
                     <KartuPeminat key={row.id} row={row} />
                  ))}
               </ul>
            ) : (
               <DataTable
                  columns={buatKolom(page * PER_HALAMAN)}
                  data={results}
                  total={total}
                  page={page}
                  getRowId={(row) => row.id}
                  showTotal={false}
                  usePagination={false}
                  className="[&_th]:text-xs [&_th]:font-semibold [&_tbody_tr:nth-child(even)]:bg-muted/40"
               />
            )}
            <Halaman page={page} total={total} onUbah={setPage} />
         </>
      );
   };

   return (
      <Card className="rounded-xl shadow-sm">
         <CardContent className="space-y-4">
            {filter}
            <Skeleton loading={isLoading} name="one_day_service_peminat" select="viewport">
               <div className="space-y-4">{isi()}</div>
            </Skeleton>
         </CardContent>
      </Card>
   );
}
