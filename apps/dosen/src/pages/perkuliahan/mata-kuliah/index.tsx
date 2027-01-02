import type { ColumnDef } from "@tanstack/react-table";
import { BoneSuspense } from "boneyard-js/react";
import { Eye } from "lucide-react";
import { lazy, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { DataPerPeriode } from "@/components/data-per-periode";
import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import { defaultParams, ENDPOINT, type Params } from "./utils";

interface MataKuliah {
   id: string;
   kode: string;
   nama: string;
   sks: number;
   jenis: string | null;
   program_studi: string;
   tahun_kurikulum: number;
   rps: boolean;
   cpl: boolean;
   cpmk: boolean;
}

const Filter = lazy(() => import("./component/filter"));

/** Sama dengan jumlah baris per halaman di `DataTable`. */
const BARIS_PER_HALAMAN = 25;

function Status({ terisi }: { terisi: boolean }) {
   return (
      <Badge
         variant="outline"
         className={cn(
            "rounded-md",
            terisi
               ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
               : "border-gray-300 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300",
         )}
      >
         {terisi ? "Sudah Terisi" : "Belum Terisi"}
      </Badge>
   );
}

function Aksi({ id, nama }: { id: string; nama: string }) {
   const { search } = useLocation();

   return (
      <DataTableAction
         useEdit={false}
         useDelete={false}
         // Tombol bawaan tidak membawa periode dan halaman yang sedang dibuka.
         customDetailButton={
            <Button className="h-6" variant="outline" asChild>
               <Link to={`${ENDPOINT}/detail/${id}${search}`} title="Lihat detail" aria-label={`Lihat detail ${nama}`}>
                  <Eye />
               </Link>
            </Button>
         }
      />
   );
}

const kolomStatus = (kunci: "rps" | "cpl" | "cpmk"): ColumnDef<MataKuliah> => ({
   accessorKey: kunci,
   header: kunci,
   cell: ({ row }) => <Status terisi={row.original[kunci]} />,
   meta: { className: "text-center" },
});

const columns: ColumnDef<MataKuliah>[] = [
   {
      id: "aksi",
      header: "aksi",
      cell: ({ row }) => <Aksi id={row.original.id} nama={row.original.nama} />,
      meta: { className: "w-20 text-center" },
   },
   { accessorKey: "tahun_kurikulum", header: "kurikulum", meta: { className: "text-center" } },
   { accessorKey: "kode", header: "kode mk" },
   { accessorKey: "nama", header: "nama mata kuliah", meta: { className: "min-w-48" } },
   { accessorKey: "sks", header: "sks", meta: { className: "text-center" } },
   { accessorKey: "jenis", header: "jenis mk", cell: ({ row }) => row.original.jenis ?? "-" },
   { accessorKey: "program_studi", header: "prodi pengampu", meta: { className: "min-w-40" } },
   {
      header: "status pengisian",
      meta: { className: "text-center" },
      columns: [kolomStatus("rps"), kolomStatus("cpl"), kolomStatus("cpmk")],
   },
];

export default function Index() {
   // Halaman dan filter disimpan di alamat, bersama periode, agar tidak hilang setelah membuka detail.
   const [searchParams, setSearchParams] = useSearchParams();
   const halaman = Math.max(Math.trunc(Number(searchParams.get("halaman"))) || 1, 1);
   const params = Object.fromEntries(Object.keys(defaultParams).map((kunci) => [kunci, searchParams.get(kunci) ?? ""])) as Params;
   const terisi = Object.fromEntries(Object.entries(params).filter(([, nilai]) => nilai));
   const [search, setSearch] = useState(params.search);

   const ubahAlamat = (ubah: (alamat: URLSearchParams) => void) =>
      setSearchParams(
         (lama) => {
            const baru = new URLSearchParams(lama);
            ubah(baru);
            return baru;
         },
         { replace: true },
      );

   const setParams = (baru: Partial<Params>) =>
      ubahAlamat((alamat) => {
         alamat.delete("halaman");
         Object.entries(baru).forEach(([kunci, nilai]) => (nilai ? alamat.set(kunci, nilai) : alamat.delete(kunci)));
      });

   const hapusFilter = () => {
      setSearch("");
      setParams(defaultParams);
   };

   return (
      <DataPerPeriode<MataKuliah>
         endpoint={ENDPOINT}
         name="perkuliahan_mata_kuliah"
         title="Mata Kuliah"
         description="Mata kuliah yang Anda ajar pada periode terpilih, beserta status pengisian RPS, CPL, dan CPMK."
         kosong={{
            title: "Belum ada mata kuliah",
            description: "Mata kuliah akan muncul setelah Anda ditetapkan sebagai pengajar kelas.",
         }}
         params={{ ...terisi, limit: BARIS_PER_HALAMAN, page: halaman - 1 }}
         filter={
            <BoneSuspense name="perkuliahan_mata_kuliah_filter" select="viewport">
               <Filter
                  params={params}
                  search={search}
                  setSearch={setSearch}
                  handleSearch={() => setParams({ search: search.trim() })}
                  setParams={setParams}
               />
            </BoneSuspense>
         }
         boneClass="border-4 border-card"
      >
         {(matakuliah, { total = 0, meta }) =>
            total === 0 && Object.keys(terisi).length > 0 ? (
               <Empty className="border border-dashed">
                  <EmptyHeader>
                     <EmptyTitle>Tidak ada mata kuliah yang cocok</EmptyTitle>
                     <EmptyDescription>Ubah kata kunci atau filternya, atau pilih periode lain.</EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                     <Button variant="outline" onClick={hapusFilter}>
                        Hapus filter
                     </Button>
                  </EmptyContent>
               </Empty>
            ) : (
               <DataTable
                  columns={columns}
                  data={matakuliah}
                  total={total}
                  page={meta?.page}
                  onPageChange={(page) => ubahAlamat((alamat) => alamat.set("halaman", String(page + 1)))}
               />
            )
         }
      </DataPerPeriode>
   );
}
