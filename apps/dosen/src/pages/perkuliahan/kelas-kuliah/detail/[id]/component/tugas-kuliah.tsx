import { DataTable } from "@/components/data-table";
import type { Kelas } from "../types";
import { Ringkasan } from "./ringkasan";

const columns = [
   "no",
   "waktu",
   "judul",
   "keterangan",
   "tugas pertemuan ke",
   "awal pengumpulan",
   "akhir pengumpulan",
   "jumlah pengumpul",
].map((header) => ({ id: header, header }));

export function TugasKuliah({ kelas }: { kelas: Kelas }) {
   return (
      <div className="space-y-4">
         <Ringkasan kelas={kelas} />
         {/* Tugas kuliah belum disimpan di SIAKAD, jadi tabelnya selalu kosong. */}
         <DataTable
            columns={columns}
            showTotal={false}
            emptyText="Data kosong"
            className="[&_th]:border-b-2 [&_th]:bg-muted [&_th]:px-1.5 [&_th]:text-center [&_th]:text-foreground [&_th]:tracking-normal"
         />
      </div>
   );
}
