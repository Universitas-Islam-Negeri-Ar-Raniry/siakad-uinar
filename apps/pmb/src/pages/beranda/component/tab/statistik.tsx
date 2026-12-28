import type { StatistikData } from "../../types";
import type { FilterLingkup } from "../../utils";
import { AntrianKerja } from "../antrian-kerja";
import { FIXTURE_STATISTIK } from "../fixture";
import { HeroBerjalan } from "../hero-berjalan";
import { Kartu } from "../statistik/kartu";
import { KartuProses } from "../statistik/kartu-proses";
import { KartuTren } from "../statistik/kartu-tren";
import { TabPanel } from "../tab-panel";
import { BarList } from "../viz/bar-list";
import { BarVertikal } from "../viz/bar-vertikal";
import { Donut } from "../viz/donut";

const DONUT: {
   kunci: keyof StatistikData & ("sumber" | "jalur" | "jenis_pendaftaran" | "sistem_kuliah" | "jenis_kelamin" | "jenis_pendidikan");
   judul: string;
}[] = [
   { kunci: "sumber", judul: "Sumber Pendaftar" },
   { kunci: "jalur", judul: "Jalur Pendaftaran" },
   { kunci: "jenis_pendaftaran", judul: "Jenis Pendaftaran" },
   { kunci: "sistem_kuliah", judul: "Sistem Kuliah" },
   { kunci: "jenis_kelamin", judul: "Jenis Kelamin" },
   { kunci: "jenis_pendidikan", judul: "Jenis Pendidikan" },
];

export default function Statistik({ filter }: Readonly<{ filter: FilterLingkup }>) {
   return (
      <TabPanel tab="statistik" filter={filter} fixture={FIXTURE_STATISTIK}>
         {(data: StatistikData, sebagaiFixture) => {
            const subjudul = `Periode Akademik ${data.lingkup.label}`;
            return (
               <div className="flex flex-col gap-4">
                  <HeroBerjalan lingkup={data.lingkup} berjalan={data.berjalan} />
                  <AntrianKerja
                     antrian={data.antrian}
                     tahap={data.berjalan?.tahap.kode ?? "BELUM_MULAI"}
                     filter={{
                        id_periode: data.lingkup.id_periode,
                        id_gelombang: filter.gelombang || undefined,
                        id_jalur_pendaftaran: filter.jalur ? Number(filter.jalur) : undefined,
                     }}
                  />
                  <div className="grid gap-4 lg:grid-cols-2">
                     <div className="h-full min-w-0">
                        <KartuProses proses={data.proses} lingkup={data.lingkup} />
                     </div>
                     <div className="h-full min-w-0">
                        <KartuTren filter={filter} label={data.lingkup.label} statis={sebagaiFixture} />
                     </div>
                  </div>
                  <div className="grid gap-4 lg:grid-cols-2">
                     {DONUT.map((item) => (
                        <Kartu key={item.kunci} judul={item.judul} subjudul={subjudul}>
                           <Donut items={data[item.kunci]} urutTetap={item.kunci === "sumber"} />
                        </Kartu>
                     ))}
                  </div>
                  <div className="grid gap-4 lg:grid-cols-2">
                     <div className="h-full min-w-0">
                        <Kartu judul="Tahun Lulus" subjudul={subjudul}>
                           <BarVertikal items={data.tahun_lulus} />
                        </Kartu>
                     </div>
                     <div className="h-full min-w-0">
                        <Kartu judul="Pendidikan Asal" subjudul={subjudul}>
                           <BarVertikal items={data.pendidikan_asal} />
                        </Kartu>
                     </div>
                  </div>
                  <div className="grid gap-4 lg:grid-cols-2">
                     <Kartu judul="Program Studi Asal" subjudul={`Pendaftar berlatar pendidikan tinggi · ${data.lingkup.label}`}>
                        <BarList items={data.prodi_asal} />
                     </Kartu>
                     <Kartu judul="Perguruan Tinggi Asal" subjudul={`Pendaftar berlatar pendidikan tinggi · ${data.lingkup.label}`}>
                        <BarList items={data.pt_asal} />
                     </Kartu>
                  </div>
               </div>
            );
         }}
      </TabPanel>
   );
}
