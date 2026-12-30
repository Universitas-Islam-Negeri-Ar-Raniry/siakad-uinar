import Grafik from "../../component/grafik";
import { langkahSumbu } from "../../mahasiswa/utils";
import { formatAngka, skalaSumbu } from "../../utils";

type Props = { judul: string; batang: { nama: string; jumlah: number; warna?: string }[]; tinggi: number };

const BIRU = "var(--kategori-1)";

export default function GrafikBatang({ judul, batang, tinggi }: Readonly<Props>) {
   const nilai = batang.map(({ jumlah }) => jumlah);

   return (
      <Grafik
         jenis="bar"
         tinggi={tinggi}
         label={`${judul}. ${batang.map(({ nama, jumlah }) => `${nama}: ${formatAngka(jumlah)}`).join("; ")}.`}
         series={[{ name: "Lulusan", data: nilai }]}
         kategori={batang.map(({ nama }) => nama.split(" "))}
         formatNilai={formatAngka}
         options={{
            colors: batang.map(({ warna }) => warna ?? BIRU),
            legend: { show: false },
            grid: { borderColor: "var(--border)", strokeDashArray: 4, padding: { top: 8, left: 8, right: 8 } },
            plotOptions: {
               bar: {
                  distributed: true,
                  columnWidth: "50%",
                  borderRadius: 4,
                  borderRadiusApplication: "end",
                  dataLabels: { position: "top", hideOverflowingLabels: false },
               },
            },
            dataLabels: {
               enabled: true,
               offsetY: -20,
               formatter: (isi) => formatAngka(Number(isi)),
               style: { fontSize: "12px", fontWeight: 500, colors: ["var(--foreground)"] },
            },
            xaxis: { labels: { rotate: 0, hideOverlappingLabels: false, style: { fontSize: "11px" } } },
            yaxis: { ...skalaSumbu(nilai, langkahSumbu(Math.max(...nilai))), labels: { formatter: formatAngka } },
            tooltip: {
               x: { formatter: (_, konteks) => batang[konteks?.dataPointIndex ?? -1]?.nama ?? "" },
               y: { formatter: (isi) => `${formatAngka(isi)} mahasiswa` },
            },
         }}
      />
   );
}
