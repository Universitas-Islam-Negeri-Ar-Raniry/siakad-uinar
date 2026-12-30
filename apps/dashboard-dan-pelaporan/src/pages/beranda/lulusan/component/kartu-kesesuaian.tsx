import Info from "../../component/info";
import KartuBagian from "../../component/kartu-bagian";
import { formatAngka, formatDesimal } from "../../utils";
import { KESESUAIAN, TINGKAT_KESESUAIAN, persenDari, type DetailTracer, type TingkatKesesuaian } from "../utils";
import { CatatanKaki, PerubahanPeriode } from "./bagian";
import GrafikBatang from "./grafik-batang";

const INFO: Record<TingkatKesesuaian, string> = {
   Tinggi: "Lulusan yang pekerjaannya sesuai dengan bidang studinya.",
   Sedang: "Lulusan yang pekerjaannya cukup berkaitan dengan bidang studinya.",
   Rendah: "Lulusan yang pekerjaannya kurang atau tidak berkaitan dengan bidang studinya.",
};

export default function KartuKesesuaian({ tracer, tahun }: Readonly<{ tracer: DetailTracer; tahun: string }>) {
   const total = TINGKAT_KESESUAIAN.reduce((jumlah, tingkat) => jumlah + tracer.tingkat[tingkat], 0);

   return (
      <KartuBagian
         judul="Kesesuaian Bidang Kerja"
         info="Seberapa sesuai pekerjaan lulusan dengan bidang studinya menurut isian tracer study."
         periode={`Tahun Selesai ${tahun}`}
      >
         <dl className="grid gap-4 max-sm:divide-y sm:grid-cols-3 sm:divide-x">
            {TINGKAT_KESESUAIAN.map((tingkat) => {
               const nama = `Kesesuaian ${tingkat}`;
               const jumlah = tracer.tingkat[tingkat];
               return (
                  <div key={tingkat} className="flex flex-col gap-1 max-sm:pb-4 max-sm:last:pb-0 sm:pr-4">
                     <dt className="text-muted-foreground flex items-center gap-1.5">
                        {nama}
                        <Info tentang={nama} isi={INFO[tingkat]} />
                     </dt>
                     <dd className="tabular-nums">
                        <span className="text-2xl font-semibold">{formatAngka(jumlah)}</span>{" "}
                        <span className="text-muted-foreground">({formatDesimal(persenDari(jumlah, total))}%)</span>
                     </dd>
                     <dd className="text-muted-foreground text-xs">
                        <PerubahanPeriode
                           nilai={jumlah}
                           lalu={tracer.lalu?.tingkat[tingkat] ?? null}
                           format={formatAngka}
                           turunBaik={tingkat === "Rendah"}
                        />
                     </dd>
                  </div>
               );
            })}
         </dl>
         <section className="flex flex-col gap-2 border-t pt-4">
            <h3 className="font-semibold">Kesesuaian Bidang Kerja berdasarkan IAPT</h3>
            <GrafikBatang
               judul="Kesesuaian bidang kerja berdasarkan IAPT"
               tinggi={300}
               batang={KESESUAIAN.map((nama) => ({ nama, jumlah: tracer.kesesuaian[nama] }))}
            />
         </section>
         <CatatanKaki isi={["Kesesuaian dihitung dari lulusan yang sudah bekerja dan mengisi tracer study."]} />
      </KartuBagian>
   );
}
