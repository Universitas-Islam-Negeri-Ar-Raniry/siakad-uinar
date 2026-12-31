/** Kolom pembimbing pada baris `perwalian` Sevima. */
export type SevimaPembimbing = {
   nim: string;
   nip_dosen_pembimbing: string | null;
   dosen_pembimbing: string | null;
   nomor_sk: string | null;
   tanggal_sk: string | null;
   is_deleted: string;
};

export type BarisPembimbing = {
   id_riwayat_pendidikan: string;
   nip: string;
   nama: string;
   nomor_sk: string;
   tanggal_sk: Date | null;
};

const isi = (nilai: string | null | undefined) => String(nilai ?? "").trim();

const tanggal = (nilai: string | null | undefined) => {
   const hasil = new Date(isi(nilai));
   return Number.isNaN(hasil.getTime()) ? null : hasil;
};

/** Pembimbing yang kosong di Sevima dilewati, sehingga pembimbing di SIAKAD dibiarkan. */
export const petakanPembimbing = (data: SevimaPembimbing[], idPerNim: Map<string, string>): BarisPembimbing[] => {
   const baris = new Map<string, BarisPembimbing>();

   for (const item of data) {
      const id_riwayat_pendidikan = idPerNim.get(item.nim);
      const nip = isi(item.nip_dosen_pembimbing);
      if (item.is_deleted === "1" || !id_riwayat_pendidikan || !nip) continue;

      baris.set(id_riwayat_pendidikan, {
         id_riwayat_pendidikan,
         nip,
         nama: isi(item.dosen_pembimbing),
         nomor_sk: isi(item.nomor_sk),
         tanggal_sk: tanggal(item.tanggal_sk),
      });
   }

   return [...baris.values()];
};
