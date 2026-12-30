const TANDA_BOM = "\uFEFF";

const sel = (isi: string | number | null) => {
   const teks = String(isi ?? "");
   return /[",\n]/.test(teks) ? `"${teks.replaceAll('"', '""')}"` : teks;
};

export const susunCsv = (baris: (string | number | null)[][]) => baris.map((kolom) => kolom.map(sel).join(",")).join("\n");

/** BOM supaya Excel membaca huruf khusus dengan benar. */
export function unduhCsv(nama: string, baris: (string | number | null)[][]) {
   const url = URL.createObjectURL(new Blob([TANDA_BOM, susunCsv(baris)], { type: "text/csv" }));
   const tautan = document.createElement("a");
   tautan.href = url;
   tautan.download = `${nama.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}.csv`;
   tautan.click();
   URL.revokeObjectURL(url);
}
