export const JENJANG = ["D4", "S1", "Profesi", "S2", "S3"] as const;
export type Jenjang = (typeof JENJANG)[number];

export type Akreditasi = "Unggul" | "Baik Sekali" | "Baik" | "A" | "B" | "C" | "Minimum";

export interface FakultasPublik {
   id: string;
   nama: string;
   nama_singkat: string;
}

export interface ProdiPublik {
   id: string;
   kode: string;
   nama: string;
   nama_singkat: string;
   jenjang: Jenjang;
   fakultas: FakultasPublik;
   gelar: string | null;
   gelar_singkat: string | null;
   akreditasi: Akreditasi | null;
   deskripsi: string | null;
   visi: string | null;
   misi: string | null;
   /** Field baru — belum ada kolomnya di DB, akan ditambah backend. */
   prospek_karier: string | null;
   kontak: { email: string | null; telepon: string | null } | null;
}
