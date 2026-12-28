import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import type { SeriTren, StatistikTrenData } from "../../types";
import type { FilterLingkup } from "../../utils";
import { FIXTURE_STATISTIK_TREN } from "../fixture";
import { TabPanel } from "../tab-panel";
import { Garis } from "../viz/garis";
import { Kartu } from "./kartu";

const SERI: { kunci: SeriTren; label: string; warna: string }[] = [
   { kunci: "daftar", label: "Daftar", warna: "var(--kategori-1)" },
   { kunci: "aktif", label: "Aktif", warna: "var(--kategori-2)" },
   { kunci: "finalisasi", label: "Finalisasi", warna: "var(--kategori-3)" },
   { kunci: "lulus", label: "Lulus", warna: "var(--kategori-4)" },
   { kunci: "daftar_ulang", label: "Daftar Ulang", warna: "var(--kategori-5)" },
];

const PERHITUNGAN: { nilai: StatistikTrenData["perhitungan"]; label: string }[] = [
   { nilai: "jumlah", label: "Jumlah per frekuensi" },
   { nilai: "kumulatif", label: "Kumulatif" },
];

const FREKUENSI: { nilai: StatistikTrenData["frekuensi"]; label: string }[] = [
   { nilai: "harian", label: "Harian" },
   { nilai: "mingguan", label: "Mingguan" },
   { nilai: "bulanan", label: "Bulanan" },
];

/** Kartu tren; `statis` (saat skeleton induk) menggambar fixture tanpa fetch dan tanpa Skeleton bersarang.
 * Kontrol tinggal di luar `TabPanel` agar tetap tampil saat grafik memuat ulang. */
export function KartuTren({ filter, label, statis = false }: Readonly<{ filter: FilterLingkup; label: string; statis?: boolean }>) {
   const [frekuensi, setFrekuensi] = useState<StatistikTrenData["frekuensi"]>("bulanan");
   const [perhitungan, setPerhitungan] = useState<StatistikTrenData["perhitungan"]>("jumlah");

   return (
      <Kartu
         judul="Statistik Pendaftaran"
         subjudul={`Periode Akademik ${label}`}
         aksi={
            <div className="flex flex-wrap justify-end gap-2">
               <Select value={perhitungan} onValueChange={(v) => setPerhitungan(v as StatistikTrenData["perhitungan"])}>
                  <SelectTrigger className="w-48" aria-label="Jenis Perhitungan Grafik">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     {PERHITUNGAN.map((item) => (
                        <SelectItem key={item.nilai} value={item.nilai}>
                           {item.label}
                        </SelectItem>
                     ))}
                  </SelectContent>
               </Select>
               <Select value={frekuensi} onValueChange={(v) => setFrekuensi(v as StatistikTrenData["frekuensi"])}>
                  <SelectTrigger className="w-32" aria-label="Frekuensi">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     {FREKUENSI.map((item) => (
                        <SelectItem key={item.nilai} value={item.nilai}>
                           {item.label}
                        </SelectItem>
                     ))}
                  </SelectContent>
               </Select>
            </div>
         }
      >
         {statis ? (
            <Garis data={FIXTURE_STATISTIK_TREN.titik} seri={SERI} mingguan={frekuensi === "mingguan"} />
         ) : (
            <TabPanel tab="statistik-tren" filter={filter} fixture={FIXTURE_STATISTIK_TREN} extraParams={{ frekuensi, perhitungan }}>
               {(data: StatistikTrenData) => <Garis data={data.titik} seri={SERI} mingguan={data.frekuensi === "mingguan"} />}
            </TabPanel>
         )}
      </Kartu>
   );
}
