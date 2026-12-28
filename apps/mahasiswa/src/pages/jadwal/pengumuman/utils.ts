import type { Pengumuman } from "@/lib/types/pengumuman";

export const endpoint = "/jadwal/pengumuman";

export const getUnitName = (fakultas?: Pengumuman["fakultas"] | null, program_studi?: Pengumuman["program_studi"] | null): string => {
   const namaFakultas = fakultas?.nama?.trim();
   const jenjang = program_studi?.tingkat_pend?.jenjang?.trim();
   const namaProgramStudi = program_studi?.nama?.trim();
   const programStudi = namaProgramStudi ? [jenjang, namaProgramStudi].filter(Boolean).join(" ") : undefined;

   if (namaFakultas && programStudi) {
      return `${namaFakultas} - ${programStudi}`;
   }

   return namaFakultas || programStudi || "Universitas";
};
