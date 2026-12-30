import { Building2, FileText, GraduationCap } from "lucide-react";
import HalamanDetail from "../component/halaman-detail";
import KartuBagian from "../component/kartu-bagian";
import { endpoint, formatAngka, ringkasPeriode } from "../utils";
import KartuDaftar from "./component/kartu-daftar";
import KartuLive from "./component/kartu-live";
import KartuPembayaran from "./component/kartu-pembayaran";
import KartuProporsi from "./component/kartu-proporsi";
import KartuStatistik from "./component/kartu-statistik";
import TabelKuota from "./component/tabel-kuota";
import type { Baris, DetailPenerimaan } from "./utils";

/** Mengikuti jenjangnya, supaya warnanya tetap saat filter berubah. */
const WARNA_JENJANG: Record<string, string> = {
   S1: "var(--kategori-1)",
   S2: "var(--color-slate-400)",
   D4: "var(--kategori-2)",
   S3: "var(--kategori-3)",
   D3: "var(--kategori-4)",
   Prof: "var(--kategori-5)",
};
const WARNA_SISTEM = ["var(--kategori-1)", "var(--kategori-2)", "var(--kategori-3)", "var(--kategori-4)", "var(--kategori-5)"];
const WARNA_LAIN = "var(--muted-foreground)";

const beriWarna = (baris: Baris[], ambil: (item: Baris, i: number) => string | undefined) =>
   baris.map((item, i) => ({ ...item, warna: ambil(item, i) ?? WARNA_LAIN }));

const belumDiisi = (jumlah: number, data: string) => jumlah > 0 && `${formatAngka(jumlah)} pendaftar belum mengisi ${data}.`;

function Isi({ data }: Readonly<{ data: DetailPenerimaan }>) {
   const periode = ringkasPeriode(data.periode.nama);

   return (
      <>
         <div className="grid gap-4 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
               <KartuStatistik tahap={data.tahap} periode={periode} />
            </div>
            <KartuLive live={data.live} />
         </div>

         <div className="grid gap-4 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
               <KartuBagian
                  judul="Kuota Program Studi"
                  info="Perbandingan kuota setiap program studi dengan jumlah calon mahasiswa yang sudah daftar ulang."
                  periode={periode}
               >
                  <TabelKuota data={data.kuota} />
               </KartuBagian>
            </div>
            <KartuDaftar
               judul="Jalur Pendaftaran"
               info="Jumlah calon mahasiswa pada setiap jalur yang dibuka di periode ini, sudah atau belum membayar formulir. Jalur mengikuti periode pendaftaran, bukan pilihan prodi."
               periode={periode}
               ikon={FileText}
               satuan="jalur"
               keterangan="dibuka pada periode ini"
               baris={data.jalur}
               kelasDaftar="max-h-75"
               kosong="Belum ada jalur yang dibuka pada periode ini."
            />
         </div>

         <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 md:max-xl:[&>:last-child]:col-span-2">
            <KartuDaftar
               judul="Peminat Prodi"
               info="Jumlah calon mahasiswa yang memilih setiap prodi, sudah atau belum membayar formulir. Dihitung dari seluruh pilihan prodi, bukan hanya pilihan pertama."
               periode={periode}
               ikon={GraduationCap}
               satuan="prodi"
               keterangan="dipilih pada periode ini"
               baris={data.peminat_prodi}
               kosong="Belum ada peminat pada periode ini."
               catatan="Satu orang bisa memilih beberapa prodi, sehingga totalnya bisa lebih besar daripada total peminat di atas."
            />
            <KartuDaftar
               judul="Asal Sekolah"
               info="Jumlah pendaftar menurut asal sekolah pada riwayat pendidikan terakhirnya. Lulusan perguruan tinggi memakai nama perguruan tingginya."
               periode={periode}
               ikon={Building2}
               satuan="sekolah"
               keterangan="asal pendaftar pada periode ini"
               baris={data.asal_sekolah}
               kosong="Belum ada asal sekolah pendaftar pada periode ini."
               catatan={belumDiisi(data.tanpa_sekolah, "asal sekolah")}
            />
            <KartuDaftar
               judul="Sebaran Wilayah"
               info="Jumlah pendaftar menurut kota/kabupaten sekolah pada riwayat pendidikan terakhirnya."
               periode={periode}
               ikon={Building2}
               satuan="kota/kabupaten"
               keterangan="asal pendaftar pada periode ini"
               baris={data.wilayah}
               kosong="Belum ada wilayah asal pendaftar pada periode ini."
               catatan={belumDiisi(data.tanpa_wilayah, "wilayah sekolah")}
            />
         </div>

         <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 md:max-xl:[&>:last-child]:col-span-2">
            <KartuProporsi
               judul="Sistem Kuliah"
               info="Proporsi calon mahasiswa menurut sistem kuliah pada periode ini. Dihitung hanya dari pilihan pertama."
               periode={periode}
               irisan={beriWarna(data.sistem_kuliah, (_, i) => WARNA_SISTEM[i])}
            />
            <KartuProporsi
               judul="Jenjang"
               info="Proporsi calon mahasiswa menurut jenjang program studi. Dihitung hanya dari pilihan pertama."
               periode={periode}
               irisan={beriWarna(data.jenjang, ({ id }) => WARNA_JENJANG[id])}
            />
            <KartuPembayaran data={data.pembayaran} periode={periode} />
         </div>
      </>
   );
}

export default function Page() {
   return (
      <HalamanDetail<DetailPenerimaan>
         judul="Detail Penerimaan Mahasiswa Baru"
         url={`${endpoint}/penerimaan`}
         skeleton="beranda_penerimaan"
      >
         {(data) => <Isi data={data} />}
      </HalamanDetail>
   );
}
