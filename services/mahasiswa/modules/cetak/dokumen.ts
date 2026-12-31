import type { Column, Content, TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import { LOGO_UIN } from "../../../lib/logo";

export type Identitas = {
   nama: string;
   nim: string;
   prodi: string;
   jenjang: string;
   fakultas: string;
};

export type Pejabat = { nama: string; nip: string } | null;

type Umum = { identitas: Identitas; tanggal_cetak: string };

export type DataKhs = Umum & {
   periode: string;
   semester: string;
   matakuliah: { kode: string; nama: string; sks: number; huruf: string; indeks: string; bobot: string }[];
   total_sks: number;
   total_bobot: string;
   ips: string;
   ipk: string;
   ketua_prodi: Pejabat;
};

export type DataKrs = Umum & {
   periode: string;
   status: string;
   kelas: { kode: string; nama: string; kelas: string; sks: number; jadwal: string; dosen: string }[];
   total_sks: number;
   pembimbing: Pejabat;
};

export type DataTranskrip = Umum & {
   matakuliah: { kode: string; nama: string; semester: string; sks: number; huruf: string; indeks: string; bobot: string }[];
   total_sks: number;
   sks_lulus: number;
   total_bobot: string;
   ipk: string;
};

const LEBAR_ISI = 515;
const LEBAR_LOGO = 54;
const GARIS_TTD = ".".repeat(48);

const tengah = (text: string | number): TableCell => ({ text: String(text), alignment: "center" });
const tebal = (text: string | number, colSpan = 1): TableCell[] => [
   { text: String(text), bold: true, alignment: "center", colSpan },
   ...Array.from({ length: colSpan - 1 }, () => ({})),
];

const kop = (fakultas: string, judul: string, subjudul?: string): Content[] => [
   {
      columns: [
         { width: LEBAR_LOGO, image: LOGO_UIN, fit: [LEBAR_LOGO, LEBAR_LOGO] },
         {
            width: "*",
            alignment: "center",
            margin: [0, 6, 0, 0],
            stack: [
               { text: "KEMENTERIAN AGAMA REPUBLIK INDONESIA", fontSize: 11 },
               { text: "UNIVERSITAS ISLAM NEGERI AR-RANIRY BANDA ACEH", bold: true, fontSize: 12 },
               { text: fakultas.toUpperCase(), bold: true, fontSize: 11 },
            ],
         },
         // Penyeimbang logo supaya teks tetap di tengah halaman.
         { width: LEBAR_LOGO, text: "" },
      ],
   },
   { canvas: [{ type: "line", x1: 0, y1: 4, x2: LEBAR_ISI, y2: 4, lineWidth: 1 }], margin: [0, 0, 0, 10] },
   { text: judul, bold: true, fontSize: 12, alignment: "center" },
   ...(subjudul ? [{ text: subjudul, alignment: "center" } satisfies Content] : []),
];

const tabelIdentitas = ({ nama, nim, prodi, jenjang }: Identitas, tambahan: [string, string][] = []): Content => ({
   table: {
      widths: [100, 8, "*"],
      body: [["Nama", nama], ["NIM", nim], ["Program Studi", `${prodi} (${jenjang})`], ...tambahan].map(([label, nilai]) => [label!, ":", nilai!]),
   },
   layout: { defaultBorder: false, paddingTop: () => 1, paddingBottom: () => 1, paddingLeft: () => 0 },
   margin: [0, 12, 0, 10],
});

const tabel = (widths: (number | "*")[], judul: string[], isi: TableCell[][]): Content => ({
   table: { headerRows: 1, dontBreakRows: true, widths, body: [judul.map((text) => tebal(text)[0]!), ...isi] },
   layout: { hLineWidth: () => 0.5, vLineWidth: () => 0.5, fillColor: (baris) => (baris === 0 ? "#eeeeee" : null) },
   fontSize: 9,
});

const kolomTtd = (jabatan: string, orang: Pejabat, labelNomor = "NIP"): Column => ({
   width: "*",
   stack: [jabatan, { text: orang?.nama || GARIS_TTD, bold: !!orang?.nama, margin: [0, 50, 0, 0] }, `${labelNomor}. ${orang?.nip || ""}`],
});

const tandaTangan = (tanggal: string, kiri: Column | null, kanan: Column): Content => ({
   unbreakable: true,
   margin: [0, 24, 0, 0],
   stack: [
      { columns: [{ width: "*", text: "" }, { width: "*", text: `Banda Aceh, ${tanggal}` }], columnGap: 60 },
      { columns: [kiri ?? { width: "*", text: "" }, kanan], columnGap: 60 },
   ],
});

const halaman = (tanggal: string, keterangan: string): Pick<TDocumentDefinitions, "pageSize" | "pageMargins" | "footer"> => ({
   pageSize: "A4",
   pageMargins: [40, 36, 40, 48],
   footer: (kini, jumlah) => ({
      margin: [40, 12, 40, 0],
      fontSize: 8,
      color: "#555555",
      columns: [
         { width: "*", text: `${keterangan} Dicetak ${tanggal}.` },
         { width: 80, text: `Halaman ${kini} dari ${jumlah}`, alignment: "right" },
      ],
   }),
});

export const dokumenKhs = (d: DataKhs): TDocumentDefinitions => ({
   ...halaman(d.tanggal_cetak, "SIAKAD UIN Ar-Raniry."),
   content: [
      ...kop(d.identitas.fakultas, "KARTU HASIL STUDI", `Periode ${d.periode}`),
      tabelIdentitas(d.identitas, [["Semester", d.semester]]),
      tabel(
         [24, 70, "*", 32, 40, 44, 44],
         ["No", "Kode", "Mata Kuliah", "SKS", "Nilai", "Indeks", "Bobot"],
         [
            ...d.matakuliah.map((mk, i) => [tengah(i + 1), mk.kode, mk.nama, tengah(mk.sks), tengah(mk.huruf), tengah(mk.indeks), tengah(mk.bobot)]),
            [...tebal("Total", 3), ...tebal(d.total_sks), ...tebal("", 2), ...tebal(d.total_bobot)],
         ],
      ),
      {
         margin: [0, 10, 0, 0],
         columns: [
            { width: "auto", text: ["Indeks Prestasi Semester (IPS): ", { text: d.ips, bold: true }] },
            { width: "auto", text: ["Indeks Prestasi Kumulatif (IPK): ", { text: d.ipk, bold: true }] },
         ],
         columnGap: 30,
      },
      tandaTangan(d.tanggal_cetak, null, kolomTtd("Ketua Program Studi,", d.ketua_prodi)),
   ],
});

export const dokumenKrs = (d: DataKrs): TDocumentDefinitions => ({
   ...halaman(d.tanggal_cetak, "SIAKAD UIN Ar-Raniry."),
   content: [
      ...kop(d.identitas.fakultas, "KARTU RENCANA STUDI", `Periode ${d.periode}`),
      tabelIdentitas(d.identitas, [["Status KRS", d.status]]),
      tabel(
         [22, 62, "*", 36, 28, 92, 118],
         ["No", "Kode", "Mata Kuliah", "Kelas", "SKS", "Jadwal", "Dosen"],
         [
            ...d.kelas.map((k, i) => [tengah(i + 1), k.kode, k.nama, tengah(k.kelas), tengah(k.sks), k.jadwal, k.dosen]),
            [...tebal("Total SKS", 4), ...tebal(d.total_sks), ...tebal("", 2)],
         ],
      ),
      tandaTangan(
         d.tanggal_cetak,
         kolomTtd("Pembimbing Akademik,", d.pembimbing),
         kolomTtd("Mahasiswa,", { nama: d.identitas.nama, nip: d.identitas.nim }, "NIM"),
      ),
   ],
});

/** Transkrip mahasiswa selalu bertanda sementara; yang resmi diterbitkan bagian akademik. */
export const dokumenTranskrip = (d: DataTranskrip): TDocumentDefinitions => ({
   ...halaman(d.tanggal_cetak, "Transkrip sementara, bukan dokumen resmi."),
   watermark: { text: "SEMENTARA", color: "#888888", opacity: 0.15, bold: true, angle: -45 },
   content: [
      ...kop(d.identitas.fakultas, "TRANSKRIP NILAI SEMENTARA"),
      tabelIdentitas(d.identitas),
      tabel(
         [24, 70, "*", 28, 32, 40, 44, 44],
         ["No", "Kode", "Mata Kuliah", "Smt", "SKS", "Nilai", "Indeks", "Bobot"],
         [
            ...d.matakuliah.map((mk, i) => [
               tengah(i + 1),
               mk.kode,
               mk.nama,
               tengah(mk.semester),
               tengah(mk.sks),
               tengah(mk.huruf),
               tengah(mk.indeks),
               tengah(mk.bobot),
            ]),
            [...tebal("Total SKS yang dinilai", 4), ...tebal(d.total_sks), ...tebal("", 2), ...tebal(d.total_bobot)],
         ],
      ),
      {
         unbreakable: true,
         margin: [0, 10, 0, 0],
         stack: [
            { text: ["SKS lulus: ", { text: String(d.sks_lulus), bold: true }] },
            { text: ["Indeks Prestasi Kumulatif (IPK): ", { text: d.ipk, bold: true }] },
            {
               text: "Transkrip ini bersifat sementara dan bukan dokumen resmi. Mata kuliah yang belum dinilai tidak dihitung dalam IPK.",
               italics: true,
               fontSize: 9,
               margin: [0, 8, 0, 0],
            },
         ],
      },
   ],
});
