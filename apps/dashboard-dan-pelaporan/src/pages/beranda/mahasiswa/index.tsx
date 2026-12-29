import HalamanDetail from "../component/halaman-detail";
import KartuBagian from "../component/kartu-bagian";
import { endpoint, formatAngka, formatDesimal, ringkasPeriode } from "../utils";
import GrafikMutasi from "./component/grafik-mutasi";
import KartuPeringkat from "./component/kartu-peringkat";
import TabelMahasiswaAktif from "./component/tabel-mahasiswa-aktif";
import TabelPrestasi from "./component/tabel-prestasi";
import type { DetailMahasiswa } from "./utils";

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
   return (
      <HalamanDetail<DetailMahasiswa> judul="Detail Mahasiswa" url={`${endpoint}/mahasiswa`} skeleton="beranda_mahasiswa">
         {(data) => <Isi data={data} />}
      </HalamanDetail>
   );
}
