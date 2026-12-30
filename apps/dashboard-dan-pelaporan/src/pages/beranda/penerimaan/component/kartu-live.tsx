import { Badge } from "@/components/ui/badge";
import Info from "../../component/info";
import KartuBagian from "../../component/kartu-bagian";
import { formatAngka, ringkasPeriode } from "../../utils";
import { TAHAP, type DetailPenerimaan } from "../utils";

type Live = NonNullable<DetailPenerimaan["live"]>;
type Kunci = Exclude<keyof Live, "periode">;
type Metrik = { kunci: Kunci; label: string; info: string };

const INFO = Object.fromEntries(TAHAP.map(({ kunci, info }) => [kunci, info])) as Record<(typeof TAHAP)[number]["kunci"], string>;

const PASANGAN: { awal: Metrik; lanjut: Metrik; sebutan: string; tindakan: string }[] = [
   {
      awal: { kunci: "peminat", label: "Peminat", info: INFO.peminat },
      lanjut: { kunci: "dihubungi", label: "Sudah Dihubungi", info: "Peminat yang sudah ditandai dihubungi oleh petugas PMB." },
      sebutan: "peminat",
      tindakan: "dihubungi",
   },
   {
      awal: { kunci: "pendaftar", label: "Pendaftar", info: INFO.pendaftar },
      lanjut: {
         kunci: "terverifikasi",
         label: "Sudah Diverifikasi",
         info: "Pendaftar yang datanya sudah final serta pas foto dan semua berkas wajibnya sudah dinyatakan valid.",
      },
      sebutan: "pendaftar",
      tindakan: "diverifikasi",
   },
   {
      awal: { kunci: "diterima", label: "Diterima Prodi", info: INFO.diterima },
      lanjut: { kunci: "daftar_ulang", label: "Sudah Daftar Ulang", info: INFO.daftar_ulang },
      sebutan: "calon mahasiswa diterima",
      tindakan: "daftar ulang",
   },
   {
      awal: { kunci: "daftar_ulang", label: "Daftar Ulang", info: INFO.daftar_ulang },
      lanjut: { kunci: "nim", label: "Mendapatkan NIM", info: "Calon mahasiswa yang sudah daftar ulang dan sudah memiliki NIM." },
      sebutan: "calon mahasiswa daftar ulang",
      tindakan: "mendapatkan NIM",
   },
];

function Kotak({ metrik: { label, info }, jumlah }: Readonly<{ metrik: Metrik; jumlah: number }>) {
   return (
      <div className="bg-muted/60 flex min-w-0 flex-col justify-between gap-1 rounded-lg p-3">
         <dt className="text-muted-foreground text-xs">
            {label} <Info tentang={label} isi={info} />
         </dt>
         <dd className="text-xl font-bold tabular-nums">{formatAngka(jumlah)}</dd>
      </div>
   );
}

function status(jumlah: number, selisih: number, sebutan: string, tindakan: string) {
   if (jumlah === 0) return `Belum ada ${sebutan}`;
   return selisih === 0 ? `Semua ${sebutan} sudah ${tindakan}` : `${formatAngka(selisih)} ${sebutan} belum ${tindakan}`;
}

export default function KartuLive({ live }: Readonly<{ live: DetailPenerimaan["live"] }>) {
   return (
      <KartuBagian
         judul="Statistik PMB"
         info="Selalu menampilkan periode pendaftaran yang sedang aktif, bukan periode pada filter, sehingga tidak berubah saat periode diganti. Setiap pasangan menunjukkan berapa orang yang belum berlanjut ke tahap berikutnya sebagai pengingat tindak lanjut."
         periode={live ? ringkasPeriode(live.periode) : "Tidak ada periode aktif"}
         className="ring-pink-300 dark:ring-pink-400/40"
         aksi={
            live && (
               <Badge className="bg-pink-700 text-white">
                  <span className="size-1.5 rounded-full bg-white motion-safe:animate-pulse" aria-hidden="true" />
                  Live
               </Badge>
            )
         }
      >
         {live ? (
            <div className="flex flex-1 flex-col justify-between gap-4">
               {PASANGAN.map(({ awal, lanjut, sebutan, tindakan }) => (
                  <div key={awal.kunci} className="flex flex-col gap-1.5">
                     <dl className="grid grid-cols-2 gap-2">
                        <Kotak metrik={awal} jumlah={live[awal.kunci]} />
                        <Kotak metrik={lanjut} jumlah={live[lanjut.kunci]} />
                     </dl>
                     <p className="text-xs text-blue-600 dark:text-blue-400">
                        {status(live[awal.kunci], live[awal.kunci] - live[lanjut.kunci], sebutan, tindakan)}
                     </p>
                  </div>
               ))}
            </div>
         ) : (
            <p className="text-muted-foreground">Belum ada periode pendaftaran yang berstatus aktif.</p>
         )}
      </KartuBagian>
   );
}
