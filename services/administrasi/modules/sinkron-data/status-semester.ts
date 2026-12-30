/** Satu baris endpoint `perwalian` Sevima adalah satu semester milik satu mahasiswa. */
export type SevimaPerwalian = {
   nim: string;
   id_periode: string;
   id_status_mahasiswa: string;
   semester_mahasiswa: string;
   ips: string;
   ipk: string;
   ipk_lulus: string;
   sks_semester: string;
   sks_total: string;
   sks_lulus: string;
   is_deleted: string;
};

export type ReferensiStatusSemester = { periode: Set<number>; status: Set<string> };

/** `undefined` berarti kosong atau tidak sah di Sevima, sehingga nilai di SIAKAD dibiarkan. */
export type NilaiStatusSemester = {
   id_status_mahasiswa: string;
   semester?: number;
   ips?: number;
   ipk?: number;
   ipk_lulus?: number;
   sks_semester?: number;
   total_sks?: number;
   total_sks_lulus?: number;
};

export type BarisStatusSemester = NilaiStatusSemester & { id_riwayat_pendidikan: string; id_semester: number };

/** Kolom SKS di database hanya menampung tiga digit. */
const MAKS_ANGKA = 999;

const angka = (nilai: string | null | undefined) => {
   const isi = String(nilai ?? "").trim();
   const hasil = Number(isi);

   return isi !== "" && hasil >= 0 && hasil <= MAKS_ANGKA ? hasil : undefined;
};

export const petakanStatusSemester = (id_riwayat_pendidikan: string, data: SevimaPerwalian[], referensi: ReferensiStatusSemester) => {
   const baris = new Map<number, BarisStatusSemester>();
   const tidakDikenal = new Set<string>();

   for (const item of data) {
      if (item.is_deleted === "1") continue;

      const id_semester = Number(item.id_periode);
      const adaPeriode = referensi.periode.has(id_semester);
      const adaStatus = referensi.status.has(item.id_status_mahasiswa);
      if (!adaPeriode) tidakDikenal.add(`periode ${item.id_periode || "kosong"}`);
      if (!adaStatus) tidakDikenal.add(`status ${item.id_status_mahasiswa || "kosong"}`);
      if (!adaPeriode || !adaStatus) continue;

      baris.set(id_semester, {
         id_riwayat_pendidikan,
         id_semester,
         id_status_mahasiswa: item.id_status_mahasiswa,
         semester: angka(item.semester_mahasiswa),
         ips: angka(item.ips),
         ipk: angka(item.ipk),
         ipk_lulus: angka(item.ipk_lulus),
         sks_semester: angka(item.sks_semester),
         total_sks: angka(item.sks_total),
         total_sks_lulus: angka(item.sks_lulus),
      });
   }

   return { baris: [...baris.values()], tidakDikenal: [...tidakDikenal] };
};
