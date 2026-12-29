import { GagalMemuat } from "@/components/gagal-memuat";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/use-api-query";
import { cn } from "@/lib/utils";
import { keepPreviousData } from "@tanstack/react-query";
import { Skeleton } from "boneyard-js/react";
import { ArrowLeft } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import FilterDashboard from "../component/filter-dashboard";
import { useFilterDashboard } from "../use-filter-dashboard";
import { endpoint, formatAngka, formatDesimal, paramsDashboard, ringkasPeriode } from "../utils";
import GrafikMutasi from "./component/grafik-mutasi";
import KartuBagian from "./component/kartu-bagian";
import KartuPeringkat from "./component/kartu-peringkat";
import TabelMahasiswaAktif from "./component/tabel-mahasiswa-aktif";
import TabelPrestasi from "./component/tabel-prestasi";
import type { DetailMahasiswa } from "./utils";

const SNAPSHOT = { excludeSelectors: ["[data-tanpa-skeleton]"] };
const KOSONG_AKM = "Belum ada mahasiswa yang memiliki AKM pada periode ini.";

function Isi({ data }: Readonly<{ data: DetailMahasiswa }>) {
   const { ringkasan, periode_lalu: lalu, per_prodi: perProdi } = data;
   const periode = ringkasPeriode(data.periode.nama);
   const rerata = (kunci: "ipk" | "ips") =>
      perProdi.flatMap(({ id, nama, [kunci]: nilai }) => (nilai === null ? [] : [{ id, nama, nilai }]));
   const umum = { periode, namaLalu: lalu?.nama ?? null };

   return (
      <>
         <section className="grid gap-4 lg:grid-cols-3" aria-label="Peringkat akademik">
            <KartuPeringkat
               {...umum}
               judul="IPK Mahasiswa"
               info="Rerata IPK mahasiswa yang memiliki Aktivitas Kuliah Mahasiswa (AKM) pada periode terpilih: jumlah IPK dibagi jumlah mahasiswa yang memiliki AKM."
               nilai={ringkasan.ipk}
               lalu={lalu?.ipk ?? null}
               format={formatDesimal}
               baris={rerata("ipk")}
               kosong={KOSONG_AKM}
            />
            <KartuPeringkat
               {...umum}
               judul="IPS Mahasiswa"
               info="Rerata IPS mahasiswa yang memiliki Aktivitas Kuliah Mahasiswa (AKM) pada periode terpilih: jumlah IPS dibagi jumlah mahasiswa yang memiliki AKM."
               nilai={ringkasan.ips}
               lalu={lalu?.ips ?? null}
               format={formatDesimal}
               baris={rerata("ips")}
               kosong={KOSONG_AKM}
            />
            <KartuPeringkat
               {...umum}
               judul="Mahasiswa Melebihi Batas Studi"
               info="Jumlah mahasiswa, memiliki AKM maupun tidak, yang semesternya melebihi batas studi jenjangnya. Contoh: batas S1 14 semester, jadi semester 15 ke atas dihitung."
               nilai={ringkasan.melebihi_batas}
               lalu={lalu?.melebihi_batas ?? null}
               format={formatAngka}
               baris={perProdi.flatMap(({ id, nama, melebihi_batas: nilai }) => (nilai > 0 ? [{ id, nama, nilai }] : []))}
               kosong="Tidak ada mahasiswa yang melebihi batas studi pada periode ini."
            />
         </section>
         <KartuBagian
            judul="Mahasiswa Aktif (Student Body)"
            info="Jumlah = mahasiswa aktif (AKM) ditambah mahasiswa tanpa status semester/perwalian. Status lainnya dirinci di kolomnya masing-masing."
            periode={periode}
         >
            <TabelMahasiswaAktif data={perProdi} />
         </KartuBagian>
         <KartuBagian
            judul="Mutasi Mahasiswa"
            info="Semua mahasiswa yang keluar pada periode ini kecuali yang lulus, dihitung per status keluar. Program studi tanpa mutasi tidak ditampilkan."
            periode={periode}
         >
            <GrafikMutasi data={data.mutasi} />
         </KartuBagian>
         <KartuBagian
            judul="Aktivitas Dan Prestasi Mahasiswa"
            info="Prestasi mahasiswa yang sudah divalidasi, dari tingkat Kecamatan sampai Internasional. Grand Total adalah jumlah semua tingkat itu."
            periode={periode}
         >
            <TabelPrestasi data={data.prestasi} />
         </KartuBagian>
      </>
   );
}

export default function Page() {
   const { search } = useLocation();
   const { queryOpsi, opsi, filter, ubahFilter } = useFilterDashboard();

   const query = useApiQuery<{ data: DetailMahasiswa }>({
      url: `${endpoint}/mahasiswa`,
      params: paramsDashboard(filter),
      options: { enabled: filter.id_periode !== null, placeholderData: keepPreviousData },
   });
   const data = query.data?.data;

   if (queryOpsi.isError) return <GagalMemuat title="Detail Mahasiswa" onRetry={() => void queryOpsi.refetch()} />;

   return (
      <Skeleton
         loading={queryOpsi.isLoading || query.isLoading}
         name="beranda_mahasiswa"
         select="viewport"
         stagger={false}
         snapshotConfig={SNAPSHOT}
      >
         {opsi && (
            <div className="flex flex-col gap-4">
               <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex items-center gap-2">
                     <Button asChild variant="ghost" size="icon-sm">
                        <Link to={{ pathname: "/beranda", search }} aria-label="Kembali ke Dashboard Pimpinan">
                           <ArrowLeft />
                        </Link>
                     </Button>
                     <h1 className="text-xl font-semibold">Detail Mahasiswa</h1>
                  </div>
                  <FilterDashboard opsi={opsi} filter={filter} onChange={ubahFilter} />
               </div>

               {filter.id_periode === null && <p className="text-muted-foreground text-sm">Belum ada periode yang memiliki data.</p>}
               {query.isError && <GagalMemuat title="Data mahasiswa" onRetry={() => void query.refetch()} />}

               {data && !query.isError && (
                  <div
                     className={cn("flex min-w-0 flex-col gap-4 transition-opacity", query.isPlaceholderData && "opacity-50")}
                     aria-busy={query.isFetching}
                  >
                     <Isi data={data} />
                  </div>
               )}
            </div>
         )}
      </Skeleton>
   );
}
