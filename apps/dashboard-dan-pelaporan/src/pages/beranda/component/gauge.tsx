type Props = { nilai: number; total: number; teks: string; label: string };

const PUSAT = 55;
const LUAR = 51.5;
const DALAM = 38.5;
const RADIUS_SUDUT = 6;

const titik = (jarak: number, sudut: number) =>
   `${(PUSAT - jarak * Math.cos(sudut)).toFixed(3)} ${(PUSAT - jarak * Math.sin(sudut)).toFixed(3)}`;

/** `strokeLinecap` hanya bisa bulat penuh, jadi busur digambar sebagai bidang agar sudutnya melengkung tipis. */
function busur(persen: number) {
   const akhir = (persen / 100) * Math.PI;
   const sinus = Math.sin(akhir / 2);
   // Busur yang sangat pendek tidak muat untuk radius penuh.
   const radius = sinus < 1 ? Math.min(RADIUS_SUDUT, (DALAM * sinus) / (1 - sinus)) : RADIUS_SUDUT;
   const geserLuar = Math.asin(radius / (LUAR - radius));
   const geserDalam = Math.asin(radius / (DALAM + radius));
   const tepiLuar = (LUAR - radius) * Math.cos(geserLuar);
   const tepiDalam = (DALAM + radius) * Math.cos(geserDalam);
   const sudut = `A ${radius} ${radius} 0 0 1`;

   return [
      `M ${titik(tepiDalam, 0)}`,
      `L ${titik(tepiLuar, 0)}`,
      `${sudut} ${titik(LUAR, geserLuar)}`,
      `A ${LUAR} ${LUAR} 0 0 1 ${titik(LUAR, akhir - geserLuar)}`,
      `${sudut} ${titik(tepiLuar, akhir)}`,
      `L ${titik(tepiDalam, akhir)}`,
      `${sudut} ${titik(DALAM, akhir - geserDalam)}`,
      `A ${DALAM} ${DALAM} 0 0 0 ${titik(DALAM, geserDalam)}`,
      `${sudut} ${titik(tepiDalam, 0)}`,
      "Z",
   ].join(" ");
}

/** Pengukur setengah lingkaran, 0% di kiri dan 100% di kanan. */
export default function Gauge({ nilai, total, teks, label }: Readonly<Props>) {
   const persen = total > 0 ? (nilai / total) * 100 : 0;

   return (
      <div className="relative mx-auto w-full max-w-52">
         <svg viewBox="0 0 110 62" className="w-full" role="img" aria-label={`${label}: ${teks}`}>
            <path d={busur(100)} className="fill-muted" />
            {persen > 0 && <path d={busur(persen)} className="fill-kategori-1" />}
         </svg>
         <span className="absolute inset-x-0 bottom-1 text-center text-2xl font-semibold tabular-nums" aria-hidden="true">
            {teks}
         </span>
      </div>
   );
}
