import type { Jenjang, PeriodePendaftaranPublik, StatusPeriode } from "@/lib/types";
import { isJenjang } from "./prodi";

/** Parse "YYYY-MM-DD" atau awalan ISO timestamp sebagai tanggal lokal 00:00 (bukan UTC) agar tidak bergeser di WIB. */
export function parseTanggal(s: string): Date {
   const [y, m, d] = s.slice(0, 10).split("-").map(Number);
   return new Date(y, m - 1, d);
}

function awalHari(date: Date): Date {
   return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getStatusPeriode(
   p: Pick<PeriodePendaftaranPublik, "tanggal_mulai" | "tanggal_berakhir">,
   today: Date = new Date(),
): StatusPeriode {
   const hari = awalHari(today).getTime();
   if (hari < parseTanggal(p.tanggal_mulai).getTime()) return "akan_dibuka";
   if (hari > parseTanggal(p.tanggal_berakhir).getTime()) return "tutup";
   return "buka";
}

export const LABEL_STATUS: Record<StatusPeriode, string> = {
   buka: "Buka",
   akan_dibuka: "Akan dibuka",
   tutup: "Tutup",
};

const URUTAN_STATUS: Record<StatusPeriode, number> = { buka: 0, akan_dibuka: 1, tutup: 2 };

/** Periode yang boleh tampil ke publik: hanya status aktif, urut buka → akan dibuka → tutup, lalu tanggal mulai. */
export function selectPeriodeTampil(list: PeriodePendaftaranPublik[], today: Date = new Date()): PeriodePendaftaranPublik[] {
   return list
      .filter((p) => p.status === "aktif" && !p.khusus_klaim)
      .map((p) => ({ p, status: getStatusPeriode(p, today) }))
      .sort((a, b) => URUTAN_STATUS[a.status] - URUTAN_STATUS[b.status] || a.p.tanggal_mulai.localeCompare(b.p.tanggal_mulai))
      .map(({ p }) => p);
}

/** Periode yang bisa dipakai mendaftar sekarang: berstatus buka dan bukan periode khusus klaim. */
export function periodeDibukaUntukDaftar(list: PeriodePendaftaranPublik[], today: Date = new Date()): PeriodePendaftaranPublik[] {
   return list.filter((p) => !p.khusus_klaim && getStatusPeriode(p, today) === "buka");
}

export interface FilterPeriode {
   idJalur?: number;
   jenjang?: Jenjang;
   status?: StatusPeriode;
   kip?: boolean;
   beasiswa?: boolean;
}

export function filterPeriode(list: PeriodePendaftaranPublik[], f: FilterPeriode, today: Date = new Date()): PeriodePendaftaranPublik[] {
   return list.filter(
      (p) =>
         (f.idJalur === undefined || p.jalur.id === f.idJalur) &&
         (f.jenjang === undefined || p.jenjang === f.jenjang) &&
         (f.status === undefined || getStatusPeriode(p, today) === f.status) &&
         (!f.kip || p.buka_kip_kuliah) &&
         (!f.beasiswa || p.buka_beasiswa),
   );
}

const STATUS_VALID: StatusPeriode[] = ["buka", "akan_dibuka", "tutup"];

/** Baca filter dari query string; nilai yang tidak dikenal diabaikan. */
export function parseFilterPeriode(params: URLSearchParams): FilterPeriode {
   const f: FilterPeriode = {};
   const status = params.get("status");
   if (status && (STATUS_VALID as string[]).includes(status)) f.status = status as StatusPeriode;
   const jenjang = params.get("jenjang");
   if (isJenjang(jenjang)) f.jenjang = jenjang;
   const jalur = Number(params.get("jalur"));
   if (params.get("jalur") && Number.isInteger(jalur)) f.idJalur = jalur;
   if (params.get("kip") === "1") f.kip = true;
   if (params.get("beasiswa") === "1") f.beasiswa = true;
   return f;
}
