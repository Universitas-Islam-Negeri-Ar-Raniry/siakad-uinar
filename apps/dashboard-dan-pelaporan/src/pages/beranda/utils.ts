export const endpoint = "/beranda";

export type OpsiFilter = {
   periode: { id_periode: number; nama: string }[];
   default_id_periode: number | null;
   fakultas: { id: string; nama: string; program_studi: { id: string; nama: string }[] }[];
};

type ProdiBerakhir = { nama: string; tanggal: string };

export type Dashboard = {
   periode: { id_periode: number; nama: string; status: "belum_mulai" | "berjalan" | "selesai" };
   mahasiswa: {
      total: number;
      aktif: number;
      status: { id: string; nama: string; jumlah: number }[];
      rerata_ips: number | null;
      aktif_tanpa_ips: number;
      keluar: { id: string; nama: string; jumlah: number }[];
   };
   akreditasi: {
      perguruan_tinggi: { peringkat: string | null; tanggal_berakhir: string | null } | null;
      total: number;
      per_peringkat: { peringkat: string; jumlah: number }[];
      belum_diisi: number;
      berakhir: ProdiBerakhir[];
      segera_berakhir: ProdiBerakhir[];
   };
   penerimaan: {
      pendaftar: number;
      diterima: number;
      daftar_ulang: number;
      nim: number;
      periode_terakhir: { id_periode: number; nama: string } | null;
   };
   dosen: { dosen: number; kelas: number; rasio_mahasiswa: number | null };
   lulusan: {
      jumlah: number;
      per_jenjang: {
         jenjang: string;
         jumlah: number;
         rerata_ipk: number | null;
         rerata_masa_studi: number | null;
         batas_masa_studi: number;
         tepat_waktu: number;
         terhitung: number;
      }[];
   };
};

/** `unit` berbentuk `fakultas:{id}` atau `prodi:{id}`; null berarti seluruh universitas. */
export type Filter = { id_periode: number | null; unit: string | null };

export function filterDariUrl(params: URLSearchParams, opsi: OpsiFilter): Filter {
   const periode = Number(params.get("periode"));
   const unit = params.get("unit");
   const daftarUnit = opsi.fakultas.flatMap((item) => [`fakultas:${item.id}`, ...item.program_studi.map((prodi) => `prodi:${prodi.id}`)]);

   return {
      id_periode: opsi.periode.some((item) => item.id_periode === periode) ? periode : opsi.default_id_periode,
      unit: unit && daftarUnit.includes(unit) ? unit : null,
   };
}

export function paramsDashboard({ id_periode, unit }: Filter) {
   const [jenis, id] = unit?.split(":") ?? [];
   return {
      id_periode,
      id_fakultas: jenis === "fakultas" ? id : undefined,
      id_program_studi: jenis === "prodi" ? id : undefined,
   };
}

const angka = new Intl.NumberFormat("id-ID");
const persen = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

export const formatAngka = (nilai: number) => angka.format(nilai);

export const formatDesimal = (nilai: number | null, digit = 2) =>
   nilai === null ? "—" : new Intl.NumberFormat("id-ID", { minimumFractionDigits: digit, maximumFractionDigits: digit }).format(nilai);

export function formatPersen(jumlah: number, total: number) {
   if (total <= 0) return "—";
   const nilai = (jumlah / total) * 100;
   if (nilai > 0 && nilai < 0.1) return "<0,1%";
   if (nilai < 100 && nilai > 99.9) return ">99,9%";
   return `${persen.format(nilai)}%`;
}

export const formatTanggal = (tanggal: string) =>
   new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(tanggal));

export type Peringatan = { id: string; tingkat: "penting" | "info"; pesan: string; prodi?: ProdiBerakhir[] };

export function susunPeringatan({ periode, akreditasi }: Dashboard): Peringatan[] {
   const daftar: Peringatan[] = [];

   if (akreditasi.berakhir.length > 0) {
      daftar.push({
         id: "akreditasi-berakhir",
         tingkat: "penting",
         pesan: `Akreditasi ${formatAngka(akreditasi.berakhir.length)} prodi sudah lewat masa berlakunya`,
         prodi: akreditasi.berakhir,
      });
   }
   if (akreditasi.segera_berakhir.length > 0) {
      daftar.push({
         id: "akreditasi-segera",
         tingkat: "penting",
         pesan: `Akreditasi ${formatAngka(akreditasi.segera_berakhir.length)} prodi berakhir dalam 12 bulan`,
         prodi: akreditasi.segera_berakhir,
      });
   }
   if (akreditasi.belum_diisi > 0) {
      daftar.push({
         id: "akreditasi-kosong",
         tingkat: "info",
         pesan: `Peringkat akreditasi ${formatAngka(akreditasi.belum_diisi)} dari ${formatAngka(akreditasi.total)} prodi aktif belum diisi di SIAKAD`,
      });
   }
   if (periode.status === "berjalan") {
      daftar.push({ id: "periode", tingkat: "info", pesan: `Periode ${periode.nama} masih berjalan, angkanya masih bisa berubah` });
   }
   if (periode.status === "belum_mulai") {
      daftar.push({ id: "periode", tingkat: "info", pesan: `Perkuliahan periode ${periode.nama} belum dimulai` });
   }

   return daftar;
}
