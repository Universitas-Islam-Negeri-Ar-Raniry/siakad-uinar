import type { SyaratUjianTugasAkhir } from "./repository";

export const status_syarat_ujian = {
   BELUM: "BELUM",
   MENUNGGU: "MENUNGGU",
   TOLAK: "TOLAK",
   SETUJU: "SETUJU",
} as const;

export type StatusSyaratUjian = (typeof status_syarat_ujian)[keyof typeof status_syarat_ujian];

type Lampiran = SyaratUjianTugasAkhir["lampiran_syarat_ujian_ta"][number];

/** TIDAK dengan catatan berarti ditolak, TIDAK tanpa catatan berarti belum diperiksa. */
const bacaStatus = (lampiran?: Lampiran): StatusSyaratUjian => {
   if (!lampiran) return "BELUM";
   if (lampiran.is_valid === "IYA") return "SETUJU";

   return lampiran.catatan ? "TOLAK" : "MENUNGGU";
};

export const susunSyaratUjian = ({
   status,
   id_tahap_aturan_tugas_akhir,
   aturan_tugas_akhir,
   lampiran_syarat_ujian_ta,
}: SyaratUjianTugasAkhir) => {
   const aktif = status === "AKTIF";
   const semuaTahap = aturan_tugas_akhir.tahap_aturan_tugas_akhir;
   const posisi = semuaTahap.findIndex((item) => item.id === id_tahap_aturan_tugas_akhir);
   const lampiran = new Map(lampiran_syarat_ujian_ta.map((item) => [item.id_syarat_tugas_akhir, item]));

   const tahap = semuaTahap.map((item, index) => {
      const terbuka = index <= posisi + 1;

      return {
         id: item.id,
         nama: item.tahap_tugas_akhir.nama,
         alasan_terkunci: terbuka ? null : `Terbuka setelah Anda mencapai tahap ${semuaTahap[index - 1].tahap_tugas_akhir.nama}.`,
         syarat: item.syarat_tugas_akhir.map((syarat) => {
            const berkas = lampiran.get(syarat.id);
            const statusSyarat = bacaStatus(berkas);

            return {
               id: syarat.id,
               nama: syarat.referensi_tugas_akhir.nama,
               keterangan: syarat.keterangan,
               status: statusSyarat,
               catatan: statusSyarat === "TOLAK" ? (berkas?.catatan ?? null) : null,
               ada_berkas: Boolean(berkas?.view_link || berkas?.download_link),
               boleh_unggah: aktif && terbuka && statusSyarat !== "SETUJU",
            };
         }),
      };
   });

   return { aktif, tahap: tahap.filter((item) => item.syarat.length > 0) };
};

type SyaratUjian = ReturnType<typeof susunSyaratUjian>;

/** Undefined bila syaratnya bukan milik aturan tugas akhir ini. */
export const cariSyarat = ({ tahap }: SyaratUjian, id: string) =>
   tahap
      .flatMap((item) => item.syarat.map((syarat) => ({ ...syarat, alasan_terkunci: item.alasan_terkunci })))
      .find((item) => item.id === id);
