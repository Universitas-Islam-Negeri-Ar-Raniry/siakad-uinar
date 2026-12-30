import { ringkasLulusan, tahunPeriode } from "./hitung";
import { namaProdi } from "./hitung-mahasiswa";

type Prodi = { id: string; nama: string };
type Lulusan = Parameters<typeof ringkasLulusan>[0][number];
type LulusanProdi = Lulusan & { riwayat_pendidikan: { program_studi: Prodi } };

/** Lulusan satu tahun akademik (semua semesternya) per prodi, dari yang terbanyak. Masa studi dalam semester. */
export function ringkasLulusanProdi(daftar: LulusanProdi[], idPeriode: number) {
   const tahun = tahunPeriode(idPeriode);
   const pada = (dicari: number) => daftar.filter((item) => tahunPeriode(item.id_periode_keluar) === dicari);
   const tahunIni = pada(tahun);

   return {
      tahun: `${tahun}/${tahun + 1}`,
      jumlah: tahunIni.length,
      jumlah_lalu: pada(tahun - 1).length,
      per_prodi: [...Map.groupBy(tahunIni, (item) => item.riwayat_pendidikan.program_studi.id)]
         .flatMap(([id, lulusan]) => {
            const { program_studi } = lulusan[0].riwayat_pendidikan;
            // Satu prodi hanya punya satu jenjang.
            return ringkasLulusan(lulusan).per_jenjang.map(({ jumlah, rerata_ipk, terhitung_ipk, rerata_masa_studi, terhitung }) => ({
               id,
               nama: namaProdi(program_studi),
               jumlah,
               rerata_ipk,
               terhitung_ipk,
               rerata_masa_studi,
               terhitung,
            }));
         })
         .sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama)),
   };
}
