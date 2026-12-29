import { useId } from "react";

const LEBAR = 100;
const TINGGI = 100;
/** Ruang di atas supaya garis tertinggi tidak terpotong. */
const PUNCAK = 4;
/** Setengah lebar lengkung perpindahan di batas dua tahap; sisanya datar supaya tinggi tiap tahap terbaca. */
const LENGKUNG = 35;

/** Tinggi tiap kolom sebanding dengan nilainya, dihitung dari nol terhadap nilai terbesar. */
export default function Funnel({ nilai }: Readonly<{ nilai: number[] }>) {
   const id = useId();
   const puncak = Math.max(1, ...nilai);
   const y = nilai.map((item) => TINGGI - (item / puncak) * (TINGGI - PUNCAK));
   const lebar = nilai.length * LEBAR;

   const lengkung = y.slice(1).map((tujuan, i) => {
      const batas = (i + 1) * LEBAR;
      return `H ${batas - LENGKUNG} C ${batas} ${y[i]} ${batas} ${tujuan} ${batas + LENGKUNG} ${tujuan}`;
   });
   const garis = `M 0 ${y[0]} ${lengkung.join(" ")} H ${lebar}`;

   return (
      <svg viewBox={`0 0 ${lebar} ${TINGGI}`} preserveAspectRatio="none" className="size-full" aria-hidden="true">
         <defs>
            <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
               <stop offset="0" stopColor="var(--kategori-1)" stopOpacity={0.9} />
               <stop offset="1" stopColor="var(--kategori-1)" stopOpacity={0.2} />
            </linearGradient>
         </defs>
         <path d={`${garis} V ${TINGGI} H 0 Z`} fill={`url(#${id})`} />
         <path d={garis} fill="none" stroke="var(--kategori-1)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
   );
}
