export type CellType = "akademik" | "profesi" | "pendukung" | "level" | "label";

export interface MatrixCell {
   type: CellType;
   text?: string;
   /** Override warna background khusus untuk cell ini */
   color?: string;
   /** Override warna teks khusus untuk cell ini */
   textColor?: string;
}

export interface SideLabel {
   title: string;
   subtitle: string;
}

export interface FooterGroup {
   label: string;
   span: number;
}

export interface QualificationMatrixConfig {
   colors: Record<CellType, string> & { background: string; border: string; title: string };
   columns: string[];
   /** Label kiri per baris (index 0 = baris paling atas). Kosong = cell pendukung */
   rowLabels: Array<string | undefined>;
   /** Isi grid utama: cells[baris][kolom], baris 0 = paling atas */
   cells: MatrixCell[][];
   footerGroups: FooterGroup[];
   sides: {
      top: SideLabel;
      left: SideLabel;
      right: SideLabel;
      bottom: SideLabel;
   };
   cellSize: number;
}

/**
 * Membangun grid diagonal: level 1 di kiri bawah sampai level N di kanan atas.
 * Cell di kiri diagonal = akademik (biru), di kanan diagonal = profesi (oranye).
 */
export function buildDiagonalCells(totalLevels: number, levelColors: Record<number, string> = {}): MatrixCell[][] {
   return Array.from({ length: totalLevels }, (_, rowIndex) => {
      const level = totalLevels - rowIndex;
      const diagonalCol = level - 1;

      return Array.from({ length: totalLevels }, (_, col): MatrixCell => {
         if (col === diagonalCol) {
            return { type: "level", text: String(level), color: levelColors[level] };
         }
         return { type: col < diagonalCol ? "akademik" : "profesi" };
      });
   });
}

const LEVEL_COLORS: Record<number, string> = {
   1: "#1A1A1A",
   2: "#333333",
   3: "#3D3D3D",
   4: "#4D4D4D",
   5: "#666666",
   6: "#808080",
   7: "#999999",
   8: "#A6A6A6",
   9: "#BFBFBF",
};

export const kkniMatrixConfig: QualificationMatrixConfig = {
   colors: {
      background: "#FFFF99",
      border: "#FFFFFF",
      title: "#FF0000",
      akademik: "#4A90D9",
      profesi: "#FFB900",
      pendukung: "#DCE8C8",
      level: "#999999",
      label: "#C4BD97",
   },
   columns: ["SMP", "SMA", "D1", "D2", "D3", "S1", "PRO", "S2", "S3"],
   rowLabels: [undefined, "U", "MD", "M", undefined, undefined, undefined, undefined, undefined],
   cells: buildDiagonalCells(9, LEVEL_COLORS),
   footerGroups: [
      { label: "OPERATOR", span: 3 },
      { label: "ANALIS", span: 3 },
      { label: "AHLI", span: 3 },
   ],
   sides: {
      top: { title: "PENDIDIKAN :", subtitle: "GELAR AKADEMIS" },
      left: { title: "PROFESI :", subtitle: "SERTIFIKAT PROFESI (PII)" },
      right: { title: "OTODIDAK :", subtitle: "PENGALAMAN KEAHLIAN KHUSUS" },
      bottom: { title: "INDUSTRI :", subtitle: "FUNGSI JABATAN KERJA" },
   },
   cellSize: 24,
};
