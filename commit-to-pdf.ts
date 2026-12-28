/// <reference types="node" />
/**
 * Simpan semua commit pada tanggal commit terakhir (HEAD) sebagai satu file PDF,
 * lengkap dengan diff tiap file dalam tampilan split kiri-kanan seperti halaman
 * commit GitHub. Commit diambil dari semua branch lokal dan remote (tanpa merge
 * commit), sehingga PDF harian yang ditimpa ulang tetap lengkap.
 *
 * Pemakaian:
 *   bun run commit:pdf                     -> report/YYYY-MM-DD.pdf (tanggal commit)
 *   bun run commit:pdf laporan.pdf         -> isi sama, nama file output custom di root project
 *   bun run commit:pdf laporan.pdf HEAD~1  -> satu commit tertentu
 *   bun run commit:pdf --no-upload         -> buat PDF saja, tanpa upload
 *   bun run commit:pdf --pushed            -> semua commit pada push terakhir (rentang @{u}@{1}..@{u})
 *                                             dalam satu PDF; nama default YYYY-MM-DD_push.pdf atau
 *                                             YYYY-MM-DD_YYYY-MM-DD_push.pdf bila tanggal commit berbeda
 *
 * Mode --pushed dijalankan sesudah sync/push: reflog remote-tracking branch
 * mencatat posisi remote sebelum push sebagai @{u}@{1}.
 *
 * PDF ditulis manual memakai font standar Courier/Helvetica, lalu otomatis
 * diunggah ke Google Drive akun pribadi (OAuth) ke folder DRIVE_FOLDER_ID.
 *
 * Setup upload (sekali):
 *   1. Google Cloud Console -> aktifkan "Google Drive API".
 *   2. Credentials -> Create OAuth client ID -> tipe "Desktop app" -> Download JSON.
 *   3. Simpan sebagai google-oauth-client.json di root project (sudah di-gitignore).
 *   4. Jalankan bun run commit:pdf, login di browser yang terbuka. Token disimpan
 *      di .google-oauth-token.json sehingga run berikutnya tidak perlu login lagi.
 *
 * Env opsional: GOOGLE_OAUTH_CLIENT_FILE, GOOGLE_OAUTH_TOKEN_FILE, GOOGLE_DRIVE_COMMIT_FOLDER_ID.
 */
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { basename, dirname, resolve } from "node:path";
import { deflateSync } from "node:zlib";
import { google, type drive_v3 } from "googleapis";

const cliArgs = process.argv.slice(2);
const positional = cliArgs.filter((arg) => !arg.startsWith("--"));
const skipUpload = cliArgs.includes("--no-upload");
const pushedMode = cliArgs.includes("--pushed");

// ---------- Konfigurasi ----------

/** Diff dengan baris lebih banyak dari ini tidak dirender (seperti "Large diffs are not rendered" di GitHub). */
const MAX_DIFF_ROWS = 1500;
/** Maksimal baris hasil wrap untuk satu baris kode panjang. */
const MAX_WRAP_LINES = 30;
/** Berkas lock tidak dirender diff-nya. */
const LOCK_FILE = /(^|\/)(bun\.lockb?|package-lock\.json|yarn\.lock|pnpm-lock\.yaml|composer\.lock)$/;
/** Indentasi project memakai 3 spasi. */
const TAB = "   ";

const PAGE_W = 841.89; // A4 landscape
const PAGE_H = 595.28;
const MARGIN = 30;
const CONTENT_W = PAGE_W - MARGIN * 2;
const BOTTOM = MARGIN + 10; // ruang untuk footer

const CODE_SIZE = 7;
const CHAR_W = CODE_SIZE * 0.6; // lebar glyph Courier = 0.6 x ukuran font
const LINE_H = 9;
const SIDE_W = CONTENT_W / 2;
const GUTTER_W = CHAR_W * 5 + 8;
const SIGN_X = GUTTER_W + 3;
const CODE_X = SIGN_X + CHAR_W + 3;
const CODE_CHARS = Math.floor((SIDE_W - CODE_X - 4) / CHAR_W);

type Font = "F1" | "F2" | "F3" | "F4"; // Courier, Helvetica-Bold, Helvetica, Courier-Bold
type RGB = readonly [number, number, number];

const hex = (value: string): RGB => [0, 2, 4].map((i) => parseInt(value.slice(i + 1, i + 3), 16) / 255) as unknown as RGB;

const COLOR = {
   text: hex("#1f2328"),
   muted: hex("#59636e"),
   border: hex("#d1d9e0"),
   fileBg: hex("#f6f8fa"),
   hunkBg: hex("#ddf4ff"),
   emptyBg: hex("#f6f8fa"),
   delBg: hex("#ffebe9"),
   delGutter: hex("#ffd7d5"),
   delText: hex("#d1242f"),
   addBg: hex("#e6ffec"),
   addGutter: hex("#ccffd8"),
   addText: hex("#1a7f37"),
} as const;

// ---------- Data git ----------

const git = (...args: string[]): string =>
   execFileSync("git", ["-c", "core.quotePath=false", ...args], { encoding: "utf8", maxBuffer: 512 * 1024 * 1024 }).trimEnd();

const SEP = "\x1f";

type Commit = {
   hash: string;
   shortHash: string;
   author: string;
   email: string;
   date: string;
   dateShort: string;
   subject: string;
   body: string;
   shortStat: string;
   rawDiff: string;
};

function readCommit(ref: string): Commit {
   const [hash, shortHash, author, email, date, dateShort, subject, body] = git(
      "log",
      "-1",
      `--format=%H${SEP}%h${SEP}%an${SEP}%ae${SEP}%ad${SEP}%as${SEP}%s${SEP}%b`,
      "--date=format:%d-%m-%Y %H:%M:%S %z",
      ref,
   ).split(SEP);
   const shortStat = git("show", "--shortstat", "--format=", "--diff-merges=first-parent", ref).trim();
   const rawDiff = git("show", "--format=", "--patch", "-M", "--no-color", "--no-ext-diff", "--diff-merges=first-parent", ref);
   return { hash, shortHash, author, email, date, dateShort, subject, body, shortStat, rawDiff };
}

/** Commit yang masuk pada push terakhir, urut dari yang paling lama. */
function pushedRefs(): string[] {
   let list: string;
   try {
      list = git("rev-list", "--reverse", "@{u}@{1}..@{u}");
   } catch {
      throw new Error("Riwayat push tidak ditemukan: branch belum punya upstream atau belum pernah di-push dari repo ini.");
   }
   const refs = list.split("\n").filter(Boolean);
   if (!refs.length) throw new Error("Tidak ada commit pada push terakhir.");
   return refs;
}

/**
 * Semua commit non-merge pada tanggal commit HEAD, urut dari yang paling lama.
 * Semua branch disertakan agar commit di PR yang belum di-merge tidak hilang saat PDF ditimpa.
 */
function dailyRefs(): string[] {
   const date = git("log", "-1", "--format=%as", "HEAD");
   const refs = git("log", "--no-merges", "--format=%as %at %H", "HEAD", "--branches", "--remotes")
      .split("\n")
      .map((line) => line.split(" "))
      .filter(([commitDate]) => commitDate === date)
      .sort((a, b) => Number(a[1]) - Number(b[1]))
      .map(([, , hash]) => hash);
   // Tanggal yang hanya berisi merge commit tetap menghasilkan laporan.
   return refs.length ? refs : ["HEAD"];
}

const branch = git("rev-parse", "--abbrev-ref", "HEAD");
const singleRef = positional[1];
const dailyMode = !pushedMode && !singleRef;
const commits = (pushedMode ? pushedRefs() : singleRef ? [singleRef] : dailyRefs()).map(readCommit);
const firstDate = commits[0].dateShort;
const lastDate = commits[commits.length - 1].dateShort;

// Default nama file: tanggal commit (YYYY-MM-DD.pdf). Mode --pushed diberi akhiran _push agar
// tidak menimpa PDF harian yang isinya lebih lengkap.
const dateRange = firstDate === lastDate ? firstDate : `${firstDate}_${lastDate}`;
const defaultOutputName = `${dateRange}${pushedMode ? "_push" : ""}.pdf`;
const outputPath = resolve(positional[0] ?? `report/${defaultOutputName}`);

// ---------- Parser unified diff ----------

type LineType = "ctx" | "add" | "del";
type DiffLine = { type: LineType; text: string; old: number; new: number };
type Hunk = { header: string; lines: DiffLine[] };
type FileDiff = {
   path: string;
   oldPath?: string;
   status: "Tambah" | "Ubah" | "Hapus" | "Rename" | "Salin";
   binary: boolean;
   hunks: Hunk[];
   additions: number;
   deletions: number;
};

function parseDiff(raw: string): FileDiff[] {
   const files: FileDiff[] = [];
   let file: FileDiff | undefined;
   let hunk: Hunk | undefined;
   let oldNo = 0;
   let newNo = 0;
   let oldLeft = 0;
   let newLeft = 0;

   for (const line of raw.split("\n")) {
      // Di dalam hunk, sisa hitungan baris menentukan apakah baris ini isi diff.
      if (file && hunk && (oldLeft > 0 || newLeft > 0)) {
         const sign = line[0];
         const text = line.slice(1);
         if (sign === "-") {
            hunk.lines.push({ type: "del", text, old: oldNo++, new: 0 });
            oldLeft--;
            file.deletions++;
            continue;
         }
         if (sign === "+") {
            hunk.lines.push({ type: "add", text, old: 0, new: newNo++ });
            newLeft--;
            file.additions++;
            continue;
         }
         if (sign === "\\") continue; // "\ No newline at end of file"
         hunk.lines.push({ type: "ctx", text, old: oldNo++, new: newNo++ });
         oldLeft--;
         newLeft--;
         continue;
      }

      if (line.startsWith("\\")) continue;

      if (line.startsWith("diff --git ")) {
         const match = /^diff --git a\/(.*) b\/(.*)$/.exec(line);
         file = { path: match?.[2] ?? line.slice(11), status: "Ubah", binary: false, hunks: [], additions: 0, deletions: 0 };
         files.push(file);
         hunk = undefined;
         continue;
      }
      if (!file) continue;

      const header = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
      if (header) {
         oldNo = Number(header[1]);
         oldLeft = header[2] === undefined ? 1 : Number(header[2]);
         newNo = Number(header[3]);
         newLeft = header[4] === undefined ? 1 : Number(header[4]);
         hunk = { header: line, lines: [] };
         file.hunks.push(hunk);
         continue;
      }

      if (line.startsWith("new file mode")) file.status = "Tambah";
      else if (line.startsWith("deleted file mode")) file.status = "Hapus";
      else if (line.startsWith("rename from ")) [file.oldPath, file.status] = [line.slice(12), "Rename"];
      else if (line.startsWith("rename to ")) file.path = line.slice(10);
      else if (line.startsWith("copy from ")) [file.oldPath, file.status] = [line.slice(10), "Salin"];
      else if (line.startsWith("copy to ")) file.path = line.slice(8);
      else if (line.startsWith("Binary files ") || line === "GIT binary patch") file.binary = true;
      else if (line.startsWith("+++ b/")) file.path = line.slice(6).replace(/\t$/, "");
   }

   return files;
}

type Side = { num: number; text: string; type: LineType } | null;
type Row = { left: Side; right: Side };

/** Susun hunk menjadi baris kiri (lama) dan kanan (baru); blok hapus dipasangkan dengan blok tambah. */
function toRows(hunk: Hunk): Row[] {
   const rows: Row[] = [];
   let dels: Side[] = [];
   let adds: Side[] = [];
   const flush = () => {
      for (let i = 0; i < Math.max(dels.length, adds.length); i++) rows.push({ left: dels[i] ?? null, right: adds[i] ?? null });
      dels = [];
      adds = [];
   };

   for (const line of hunk.lines) {
      if (line.type === "del") dels.push({ num: line.old, text: line.text, type: "del" });
      else if (line.type === "add") adds.push({ num: line.new, text: line.text, type: "add" });
      else {
         flush();
         rows.push({ left: { num: line.old, text: line.text, type: "ctx" }, right: { num: line.new, text: line.text, type: "ctx" } });
      }
   }
   flush();
   return rows;
}

// ---------- Penulis halaman PDF ----------

const escapePdf = (text: string): string => {
   let out = "";
   for (const ch of text.replace(/\t/g, TAB).replace(/\r/g, "")) {
      const code = ch.codePointAt(0)!;
      if (ch === "\\" || ch === "(" || ch === ")") out += `\\${ch}`;
      else if (code >= 32 && code < 127) out += ch;
      else if (code >= 160 && code <= 255) out += `\\${code.toString(8).padStart(3, "0")}`;
      else out += "?";
   }
   return out;
};

const fontWidth = (font: Font): number => (font === "F3" ? 0.55 : 0.6);
const textWidth = (text: string, font: Font, size: number): number => text.length * size * fontWidth(font);
const n = (value: number): string => value.toFixed(2);
const rgb = (color: RGB): string => color.map((c) => c.toFixed(3)).join(" ");

class PdfPages {
   readonly pages: string[][] = [];
   /** Teks footer kiri tiap halaman, sejajar dengan pages. */
   readonly labels: string[] = [];
   private ops: string[] = [];
   y = PAGE_H - MARGIN;
   label = "";
   onPageStart?: () => void;

   ensure(height: number) {
      if (this.y - height < BOTTOM) this.newPage();
   }

   newPage() {
      this.pages.push(this.ops);
      this.labels.push(this.label);
      this.ops = [];
      this.y = PAGE_H - MARGIN;
      this.onPageStart?.();
   }

   finish() {
      if (this.ops.length) {
         this.pages.push(this.ops);
         this.labels.push(this.label);
      }
      return this.pages;
   }

   rect(x: number, top: number, width: number, height: number, fill: RGB, stroke?: RGB) {
      const shape = `${n(x)} ${n(top - height)} ${n(width)} ${n(height)} re`;
      this.ops.push(stroke ? `${rgb(fill)} rg ${rgb(stroke)} RG 0.5 w ${shape} B` : `${rgb(fill)} rg ${shape} f`);
   }

   line(x1: number, y1: number, x2: number, y2: number, color: RGB) {
      this.ops.push(`${rgb(color)} RG 0.5 w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`);
   }

   text(x: number, baseline: number, font: Font, size: number, value: string, color: RGB = COLOR.text) {
      if (!value) return;
      this.ops.push(`BT /${font} ${size} Tf ${rgb(color)} rg ${n(x)} ${n(baseline)} Td (${escapePdf(value)}) Tj ET`);
   }
}

const doc = new PdfPages();

const wrapWords = (text: string, max: number): string[] => {
   if (text.length <= max) return [text];
   const result: string[] = [];
   const indent = text.match(/^\s*/)?.[0] ?? "";
   let rest = text;
   while (rest.length > max) {
      let cut = rest.lastIndexOf(" ", max);
      if (cut <= indent.length) cut = max;
      result.push(rest.slice(0, cut));
      rest = indent + rest.slice(cut).trimStart();
   }
   result.push(rest);
   return result;
};

const truncate = (text: string, max: number): string => (text.length > max ? `${text.slice(0, Math.max(0, max - 3))}...` : text);

function paragraph(text: string, font: Font = "F1", size = 9, gapBefore = 0, color: RGB = COLOR.text) {
   const lineHeight = size * 1.35;
   const max = Math.floor(CONTENT_W / (size * fontWidth(font)));
   doc.y -= gapBefore;
   for (const part of wrapWords(text, max)) {
      doc.ensure(lineHeight);
      doc.y -= lineHeight;
      doc.text(MARGIN, doc.y + size * 0.25, font, size, part, color);
   }
}

// ---------- Bagian ringkasan ----------

/** Halaman pembuka laporan harian dan mode --pushed: daftar semua commit di dalamnya. */
function renderOverview(list: Commit[]) {
   paragraph(dailyMode ? "Laporan Commit Harian" : "Laporan Push", "F2", 18);
   paragraph(`${list.length} commit pada ${dailyMode ? `tanggal ${firstDate}` : "push terakhir"}`, "F3", 11, 4);
   paragraph(`Branch : ${dailyMode ? "semua branch" : branch}`, "F1", 9, 6);
   if (pushedMode) paragraph(`Rentang: ${list[0].shortHash}..${list[list.length - 1].shortHash}`);
   paragraph(`Tanggal: ${firstDate === lastDate ? firstDate : `${firstDate} s.d. ${lastDate}`}`);

   paragraph("Daftar Commit", "F2", 12, 12);
   list.forEach((commit, index) => {
      const no = `${index + 1}.`.padEnd(String(list.length).length + 2);
      paragraph(`${no}${commit.shortHash}  ${commit.dateShort}  ${commit.subject}`);
   });
}

function renderSummary(commit: Commit, files: FileDiff[], heading: string) {
   paragraph(heading, "F2", 18);
   paragraph(commit.subject, "F3", 11, 4);
   paragraph(`Commit : ${commit.hash}`, "F1", 9, 6);
   // Commit laporan harian bisa berasal dari branch selain yang sedang aktif.
   if (!dailyMode) paragraph(`Branch : ${branch}`);
   paragraph(`Author : ${commit.author} <${commit.email}>`);
   paragraph(`Tanggal: ${commit.date}`);
   if (commit.shortStat) paragraph(`Statistik: ${commit.shortStat}`);

   paragraph("Pesan Commit", "F2", 12, 12);
   for (const line of [commit.subject, "", ...commit.body.split("\n")]) paragraph(line);

   paragraph("Daftar File", "F2", 12, 12);
   const statWidth = Math.max(...files.map((f) => `+${f.additions}`.length + `-${f.deletions}`.length + 1), 0);
   for (const file of files) {
      const stat = `+${file.additions} -${file.deletions}`.padEnd(statWidth);
      const path = file.oldPath ? `${file.oldPath} -> ${file.path}` : file.path;
      paragraph(`${file.status.padEnd(7)} ${stat}  ${path}`);
   }
}

// ---------- Bagian diff split ----------

let currentFile: FileDiff | undefined;

const STATUS_COLOR: Record<FileDiff["status"], RGB> = {
   Tambah: COLOR.addText,
   Hapus: COLOR.delText,
   Ubah: COLOR.muted,
   Rename: COLOR.muted,
   Salin: COLOR.muted,
};

function drawFileHeader(file: FileDiff, continued = false) {
   const height = continued ? 16 : 22;
   const baseline = doc.y - height / 2 - 3;
   doc.rect(MARGIN, doc.y, CONTENT_W, height, COLOR.fileBg, COLOR.border);

   const badge = `[${file.status}]`;
   const stats = `+${file.additions} -${file.deletions}`;
   const pathMax = Math.floor((CONTENT_W - textWidth(badge, "F2", 8) - textWidth(stats, "F4", 8) - 40) / (8 * 0.6));
   const path = `${file.oldPath ? `${file.oldPath} -> ${file.path}` : file.path}${continued ? " (lanjutan)" : ""}`;

   doc.text(MARGIN + 6, baseline, "F2", 8, badge, STATUS_COLOR[file.status]);
   doc.text(MARGIN + 12 + textWidth(badge, "F2", 8), baseline, continued ? "F3" : "F2", 8, truncate(path, pathMax));

   const statsX = MARGIN + CONTENT_W - 6 - textWidth(stats, "F4", 8);
   doc.text(statsX, baseline, "F4", 8, `+${file.additions}`, COLOR.addText);
   doc.text(statsX + textWidth(`+${file.additions} `, "F4", 8), baseline, "F4", 8, `-${file.deletions}`, COLOR.delText);
   doc.y -= height;
}

doc.onPageStart = () => {
   if (currentFile) drawFileHeader(currentFile, true);
};

function drawFrame(top: number, height: number) {
   doc.line(MARGIN, top, MARGIN, top - height, COLOR.border);
   doc.line(MARGIN + CONTENT_W, top, MARGIN + CONTENT_W, top - height, COLOR.border);
}

function drawNote(text: string) {
   const height = 18;
   doc.ensure(height);
   doc.rect(MARGIN, doc.y, CONTENT_W, height, COLOR.emptyBg, COLOR.border);
   doc.text(MARGIN + 8, doc.y - 12, "F3", 8, text, COLOR.muted);
   doc.y -= height;
}

function drawHunkHeader(header: string) {
   const height = LINE_H + 4;
   doc.ensure(height + LINE_H + 2);
   doc.rect(MARGIN, doc.y, CONTENT_W, height, COLOR.hunkBg);
   drawFrame(doc.y, height);
   doc.text(MARGIN + 6, doc.y - height + 4, "F1", CODE_SIZE, truncate(header, Math.floor((CONTENT_W - 12) / CHAR_W)), COLOR.muted);
   doc.y -= height;
}

const splitCode = (text: string): string[] => {
   const expanded = text.replace(/\t/g, TAB);
   const chunks: string[] = [];
   for (let i = 0; i < expanded.length; i += CODE_CHARS) chunks.push(expanded.slice(i, i + CODE_CHARS));
   if (chunks.length > MAX_WRAP_LINES) {
      chunks.length = MAX_WRAP_LINES;
      chunks[MAX_WRAP_LINES - 1] = truncate(chunks[MAX_WRAP_LINES - 1], CODE_CHARS - 12) + " (dipotong)";
   }
   return chunks.length ? chunks : [""];
};

function drawSide(x: number, top: number, height: number, side: Side, lines: string[]) {
   if (!side) {
      doc.rect(x, top, SIDE_W, height, COLOR.emptyBg);
      return;
   }

   if (side.type !== "ctx") {
      const isDel = side.type === "del";
      doc.rect(x, top, GUTTER_W, height, isDel ? COLOR.delGutter : COLOR.addGutter);
      doc.rect(x + GUTTER_W, top, SIDE_W - GUTTER_W, height, isDel ? COLOR.delBg : COLOR.addBg);
      doc.text(x + SIGN_X, top - LINE_H + 1.5, "F1", CODE_SIZE, isDel ? "-" : "+", isDel ? COLOR.delText : COLOR.addText);
   }

   const num = String(side.num);
   doc.text(x + GUTTER_W - 4 - num.length * CHAR_W, top - LINE_H + 1.5, "F1", CODE_SIZE, num, COLOR.muted);
   lines.forEach((line, index) => doc.text(x + CODE_X, top - LINE_H * (index + 1) + 1.5, "F1", CODE_SIZE, line));
}

function drawRow(row: Row) {
   const left = row.left ? splitCode(row.left.text) : [];
   const right = row.right ? splitCode(row.right.text) : [];
   const height = Math.max(left.length, right.length, 1) * LINE_H + 1;

   doc.ensure(height);
   const top = doc.y;
   drawSide(MARGIN, top, height, row.left, left);
   drawSide(MARGIN + SIDE_W, top, height, row.right, right);
   doc.line(MARGIN + SIDE_W, top, MARGIN + SIDE_W, top - height, COLOR.border);
   drawFrame(top, height);
   doc.y -= height;
}

function renderDiff(files: FileDiff[]) {
   if (!files.length) return;
   doc.newPage();
   paragraph("Perubahan File", "F2", 12);
   doc.y -= 6;

   for (const file of files) {
      const rows = file.hunks.map((hunk) => ({ header: hunk.header, rows: toRows(hunk) }));
      const totalRows = rows.reduce((sum, hunk) => sum + hunk.rows.length, 0);

      doc.ensure(22 + LINE_H * 4);
      drawFileHeader(file);

      if (file.binary) drawNote("Berkas biner tidak ditampilkan.");
      else if (LOCK_FILE.test(file.path)) drawNote("Berkas lock tidak ditampilkan.");
      else if (totalRows > MAX_DIFF_ROWS) drawNote(`Diff terlalu besar (${totalRows} baris), tidak ditampilkan.`);
      else if (!totalRows) drawNote(file.status === "Rename" ? "Berkas dipindahkan tanpa perubahan isi." : "Tidak ada perubahan isi.");
      else {
         currentFile = file;
         for (const hunk of rows) {
            drawHunkHeader(hunk.header);
            for (const row of hunk.rows) drawRow(row);
         }
         currentFile = undefined;
         doc.line(MARGIN, doc.y, MARGIN + CONTENT_W, doc.y, COLOR.border);
      }

      doc.y -= 14;
   }
}

// ---------- Susun dokumen ----------

const footerLabel = (commit: Commit) => `${commit.shortHash} - ${commit.subject}`;
let fileCount = 0;

const withOverview = pushedMode || dailyMode;
if (withOverview) {
   doc.label = dailyMode
      ? `Commit harian ${firstDate} (${commits.length} commit)`
      : `Push ${branch} ${commits[0].shortHash}..${commits[commits.length - 1].shortHash} (${commits.length} commit)`;
   renderOverview(commits);
}

commits.forEach((commit, index) => {
   const files = parseDiff(commit.rawDiff);
   fileCount += files.length;
   if (withOverview) doc.newPage();
   doc.label = footerLabel(commit);
   renderSummary(commit, files, withOverview ? `Commit ${index + 1} dari ${commits.length}` : "Laporan Commit");
   renderDiff(files);
});

// ---------- Serialisasi PDF ----------

const pages = doc.finish();
const objects: Array<string | Buffer> = [];
const addObject = (value: string | Buffer): number => objects.push(value);

const catalogId = addObject("");
const pagesId = addObject("");
const fonts = {
   F1: addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>"),
   F2: addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"),
   F3: addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"),
   F4: addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>"),
};
const fontResources = Object.entries(fonts)
   .map(([name, id]) => `/${name} ${id} 0 R`)
   .join(" ");

const pageIds = pages.map((ops, index) => {
   const footerLeft = truncate(doc.labels[index] ?? "", 120);
   const footerRight = `Halaman ${index + 1} dari ${pages.length}`;
   const footer = [
      `BT /F3 7 Tf ${rgb(COLOR.muted)} rg ${n(MARGIN)} ${n(MARGIN / 2)} Td (${escapePdf(footerLeft)}) Tj ET`,
      `BT /F3 7 Tf ${rgb(COLOR.muted)} rg ${n(MARGIN + CONTENT_W - textWidth(footerRight, "F3", 7))} ${n(MARGIN / 2)} Td (${escapePdf(footerRight)}) Tj ET`,
   ];
   const stream = deflateSync(Buffer.from([...ops, ...footer].join("\n"), "latin1"));
   const contentId = addObject(
      Buffer.concat([
         Buffer.from(`<< /Length ${stream.length} /Filter /FlateDecode >>\nstream\n`, "latin1"),
         stream,
         Buffer.from("\nendstream", "latin1"),
      ]),
   );
   return addObject(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
         `/Resources << /Font << ${fontResources} >> >> /Contents ${contentId} 0 R >>`,
   );
});

objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

const chunks: Buffer[] = [];
let size = 0;
const write = (value: string | Buffer) => {
   const buffer = typeof value === "string" ? Buffer.from(value, "latin1") : value;
   chunks.push(buffer);
   size += buffer.length;
};

write("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n");
const offsets = objects.map((value, index) => {
   const offset = size;
   write(`${index + 1} 0 obj\n`);
   write(value);
   write("\nendobj\n");
   return offset;
});
const xrefOffset = size;
write(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
write(offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join(""));
write(`trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, Buffer.concat(chunks));
console.log(`PDF dibuat: ${outputPath} (${pages.length} halaman, ${commits.length} commit, ${fileCount} file)`);

// ---------- Upload Google Drive (OAuth akun pribadi) ----------

const CLIENT_FILE = resolve(process.env.GOOGLE_OAUTH_CLIENT_FILE ?? "google-oauth-client.json");
const TOKEN_FILE = resolve(process.env.GOOGLE_OAUTH_TOKEN_FILE ?? ".google-oauth-token.json");
/** Folder tujuan upload laporan commit di Google Drive. */
const DRIVE_FOLDER_ID = process.env.GOOGLE_DRIVE_COMMIT_FOLDER_ID ?? "1D9DDUgjX23rrYNuA7_RzPILLuuf6Xauz";
/** Scope penuh diperlukan karena folder tujuan dibuat manual, bukan oleh script ini. */
const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive";
const SCOPES = [DRIVE_SCOPE];
const LOGIN_TIMEOUT_MS = 5 * 60 * 1000;

type OAuthClient = InstanceType<typeof google.auth.OAuth2>;
type Credentials = Parameters<OAuthClient["setCredentials"]>[0];

function readClientConfig(): { client_id: string; client_secret: string } {
   if (!existsSync(CLIENT_FILE)) {
      throw new Error(
         `File OAuth client tidak ditemukan: ${CLIENT_FILE}\n` +
            "Buat OAuth client ID tipe 'Desktop app' di Google Cloud Console, download JSON-nya, lalu simpan di path tersebut.",
      );
   }
   const json = JSON.parse(readFileSync(CLIENT_FILE, "utf8"));
   const config = json.installed ?? json.web;
   if (!config?.client_id || !config?.client_secret)
      throw new Error(`Format ${CLIENT_FILE} tidak valid (client_id/client_secret tidak ada).`);
   return config;
}

const saveTokens = (tokens: Credentials) => writeFileSync(TOKEN_FILE, JSON.stringify(tokens, null, 2), { mode: 0o600 });

function openBrowser(url: string) {
   const [command, args] =
      process.platform === "darwin"
         ? ["open", [url]]
         : process.platform === "win32"
           ? ["cmd", ["/c", "start", "", url]]
           : ["xdg-open", [url]];
   spawn(command, args as string[], { stdio: "ignore", detached: true })
      .on("error", () => undefined)
      .unref();
}

/** Login lewat browser dengan redirect ke server lokal 127.0.0.1 (alur OAuth "Desktop app"). */
function authorizeInBrowser(clientId: string, clientSecret: string): Promise<Credentials> {
   return new Promise((resolveTokens, reject) => {
      const state = randomUUID();
      const server = createServer();
      let oauth: OAuthClient;

      const timer = setTimeout(() => {
         server.close();
         reject(new Error("Login Google dibatalkan: tidak ada respons dalam 5 menit."));
      }, LOGIN_TIMEOUT_MS);

      server.on("request", async (req, res) => {
         const url = new URL(req.url ?? "/", "http://127.0.0.1");
         if (url.pathname !== "/oauth2callback") {
            res.writeHead(404).end();
            return;
         }

         const code = url.searchParams.get("code");
         const valid = Boolean(code) && url.searchParams.get("state") === state;
         res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(
            valid ? "<h3>Login berhasil.</h3><p>Tab ini boleh ditutup.</p>" : "<h3>Login gagal.</h3><p>Silakan jalankan ulang script.</p>",
         );
         clearTimeout(timer);
         server.close();

         if (!valid) {
            reject(new Error(`Login Google gagal: ${url.searchParams.get("error") ?? "state/kode tidak valid"}`));
            return;
         }
         try {
            const { tokens } = await oauth.getToken(code!);
            resolveTokens(tokens);
         } catch (error) {
            reject(error);
         }
      });

      server.listen(0, "127.0.0.1", () => {
         const { port } = server.address() as AddressInfo;
         oauth = new google.auth.OAuth2(clientId, clientSecret, `http://127.0.0.1:${port}/oauth2callback`);
         const authUrl = oauth.generateAuthUrl({ access_type: "offline", prompt: "consent", scope: SCOPES, state });
         console.log(`\nLogin Google Drive diperlukan. Browser akan terbuka; jika tidak, buka URL ini:\n${authUrl}\n`);
         openBrowser(authUrl);
      });
   });
}

async function getAuthClient(): Promise<OAuthClient> {
   const { client_id, client_secret } = readClientConfig();
   let tokens: Credentials | null = existsSync(TOKEN_FILE) ? JSON.parse(readFileSync(TOKEN_FILE, "utf8")) : null;

   // Token lama tanpa scope drive penuh (mis. dari scope drive.file) harus login ulang.
   const hasScope = tokens?.scope?.split(" ").includes(DRIVE_SCOPE) ?? false;
   if (!tokens?.refresh_token || !hasScope) {
      tokens = await authorizeInBrowser(client_id, client_secret);
      saveTokens(tokens);
   }

   const client = new google.auth.OAuth2(client_id, client_secret);
   client.setCredentials(tokens);
   // Simpan token baru setiap kali access token di-refresh otomatis.
   client.on("tokens", (fresh) => saveTokens({ ...tokens, ...fresh }));
   return client;
}

const escapeQuery = (value: string) => value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

/** Upload PDF; jika nama yang sama sudah ada di folder (tanggal yang sama), isinya ditimpa. */
async function uploadToDrive(filePath: string): Promise<drive_v3.Schema$File> {
   const drive = google.drive({ version: "v3", auth: await getAuthClient() });
   const name = basename(filePath);
   const media = { mimeType: "application/pdf", body: createReadStream(filePath) };
   const fields = "id, name, webViewLink";

   const { data } = await drive.files.list({
      q: `name = '${escapeQuery(name)}' and '${escapeQuery(DRIVE_FOLDER_ID)}' in parents and trashed = false`,
      fields: "files(id)",
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
   });
   const existingId = data.files?.[0]?.id;

   const response = existingId
      ? await drive.files.update({ fileId: existingId, media, fields, supportsAllDrives: true })
      : await drive.files.create({ requestBody: { name, parents: [DRIVE_FOLDER_ID] }, media, fields, supportsAllDrives: true });
   return response.data;
}

const isReauthorizationRequired = (error: unknown) => {
   const message = String((error as { message?: string })?.message ?? error);
   return message.includes("invalid_grant") || message.includes("unauthorized_client");
};

if (!skipUpload) {
   try {
      let uploaded: drive_v3.Schema$File;
      try {
         uploaded = await uploadToDrive(outputPath);
      } catch (error) {
         // Token lama bisa dicabut atau berasal dari OAuth client yang berbeda.
         if (!isReauthorizationRequired(error)) throw error;
         rmSync(TOKEN_FILE, { force: true });
         uploaded = await uploadToDrive(outputPath);
      }
      console.log(`Terunggah ke Google Drive (${uploaded.name}): ${uploaded.webViewLink}`);
   } catch (error) {
      console.error(`Upload Google Drive gagal: ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
   }
}
