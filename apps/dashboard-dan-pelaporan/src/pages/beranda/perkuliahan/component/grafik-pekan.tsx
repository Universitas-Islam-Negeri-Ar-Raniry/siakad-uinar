import Grafik from "../../component/grafik";
import { formatAngka } from "../../utils";
import { persenPekan, teksPersen, type DetailPerkuliahan } from "../utils";

type Props = { data: DetailPerkuliahan["per_pekan"]; pekanBerjalan: number };

export default function GrafikPekan({ data, pekanBerjalan }: Readonly<Props>) {
   const persen = persenPekan(data, pekanBerjalan);
   if (persen.every((nilai) => nilai === null)) return <p className="text-muted-foreground">Belum ada pekan perkuliahan yang berjalan.</p>;

   return (
      <div className="overflow-x-auto [scrollbar-width:thin]">
         <div className="min-w-160">
            <Grafik
               jenis="line"
               tinggi={340}
               series={[{ name: "Kelas terlaksana", data: persen }]}
               kategori={data.map(({ pekan }) => `Pekan ke-${pekan}`)}
               label={`Kelas terlaksana tiap pekan. ${persen.map((nilai, i) => `Pekan ke-${i + 1}: ${nilai === null ? "tidak ada kelas" : teksPersen(nilai)}`).join("; ")}.`}
               formatNilai={(nilai) => `${nilai}%`}
               options={{
                  colors: ["var(--mutasi-1)"],
                  grid: { borderColor: "var(--border)", strokeDashArray: 4, padding: { left: 24, right: 16 } },
                  markers: { size: 5, strokeColors: "var(--card)", strokeWidth: 2 },
                  xaxis: { labels: { rotate: -45, rotateAlways: true, hideOverlappingLabels: false, maxHeight: 80 } },
                  yaxis: { min: 0, max: 100, tickAmount: 5 },
                  tooltip: {
                     y: {
                        formatter: (nilai, opsi?: { dataPointIndex: number }) => {
                           const pekan = data[opsi?.dataPointIndex ?? 0];
                           return `${teksPersen(nilai)} (${formatAngka(pekan.nilai)} dari ${formatAngka(pekan.total)} kelas)`;
                        },
                     },
                  },
               }}
            />
         </div>
      </div>
   );
}
