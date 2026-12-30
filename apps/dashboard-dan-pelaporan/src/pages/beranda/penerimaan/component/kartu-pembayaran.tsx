import { CircleAlert, Lightbulb } from "lucide-react";
import KartuBagian from "../../component/kartu-bagian";
import { formatAngka } from "../../utils";
import type { DetailPenerimaan, Irisan } from "../utils";
import DonatProporsi from "./donat-proporsi";

type Props = { data: DetailPenerimaan["pembayaran"]; periode: string };

export default function KartuPembayaran({ data, periode }: Readonly<Props>) {
   const { lunas, belum_lunas, tanpa_tagihan } = data;
   const irisan: Irisan[] = [
      { id: "lunas", nama: "Lunas", jumlah: lunas, warna: "var(--kategori-1)" },
      { id: "belum_lunas", nama: "Belum Lunas", jumlah: belum_lunas, warna: "var(--kategori-4)" },
   ];

   return (
      <KartuBagian
         judul="Pembayaran"
         info="Persentase Lunas = pendaftar yang sudah melunasi seluruh tagihannya / pendaftar yang memiliki tagihan x 100%. Pendaftar tanpa tagihan tidak dihitung. Pendaftar yang masih punya tagihan belum dibayar dihitung Belum Lunas."
         periode={periode}
      >
         {lunas + belum_lunas > 0 ? (
            <>
               <DonatProporsi judul="Pembayaran" irisan={irisan} pusat={75} />
               <dl className="grid grid-cols-2 divide-x">
                  {irisan.map(({ id, nama, jumlah, warna }) => (
                     <div key={id} className="flex flex-col items-center gap-1 px-2">
                        <dt className="text-muted-foreground flex items-center gap-2">
                           <span className="size-2.5 rounded-full" style={{ backgroundColor: warna }} aria-hidden="true" />
                           {nama}
                        </dt>
                        <dd className="text-xl font-bold tabular-nums">{formatAngka(jumlah)}</dd>
                     </div>
                  ))}
               </dl>
            </>
         ) : (
            <p className="text-muted-foreground">Belum ada pendaftar yang memiliki tagihan pada periode ini.</p>
         )}
         <div className="text-muted-foreground mt-auto flex flex-col gap-2 border-t pt-4 text-xs">
            {belum_lunas > 0 && (
               <p className="flex gap-2">
                  <CircleAlert className="text-destructive size-4 shrink-0" aria-hidden="true" />
                  {formatAngka(belum_lunas)} pendaftar masih memiliki tagihan yang belum dilunasi.
               </p>
            )}
            <p className="flex gap-2">
               <Lightbulb className="text-kategori-2 size-4 shrink-0" aria-hidden="true" />
               {tanpa_tagihan > 0
                  ? `${formatAngka(tanpa_tagihan)} pendaftar tidak memiliki tagihan, sehingga tidak masuk perhitungan.`
                  : "Tagihan yang dihitung adalah tagihan formulir dan daftar ulang."}
            </p>
         </div>
      </KartuBagian>
   );
}
