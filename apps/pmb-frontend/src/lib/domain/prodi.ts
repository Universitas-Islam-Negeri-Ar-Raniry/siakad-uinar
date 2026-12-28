import { JENJANG, type Jenjang, type ProdiPublik } from "@/lib/types";

export interface FilterProdi {
   jenjang?: Jenjang;
   idFakultas?: string;
   q?: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(v: string | null): v is string {
   return v !== null && UUID_RE.test(v);
}

export function filterProdi(list: ProdiPublik[], f: FilterProdi): ProdiPublik[] {
   const q = f.q?.trim().toLowerCase() ?? "";
   return list.filter(
      (p) =>
         (f.jenjang === undefined || p.jenjang === f.jenjang) &&
         (f.idFakultas === undefined || p.fakultas.id === f.idFakultas) &&
         (q === "" || p.nama.toLowerCase().includes(q) || p.nama_singkat.toLowerCase().includes(q)),
   );
}

export function ringkasanProdi(p: ProdiPublik): string | null {
   return p.prospek_karier?.trim() || p.deskripsi?.trim() || null;
}

export function hitungPerJenjang(list: ProdiPublik[]): Record<Jenjang, number> {
   const hasil = Object.fromEntries(JENJANG.map((j) => [j, 0])) as Record<Jenjang, number>;
   for (const p of list) hasil[p.jenjang] += 1;
   return hasil;
}

export function isJenjang(v: string | null): v is Jenjang {
   return v !== null && (JENJANG as readonly string[]).includes(v);
}

/** Baca filter dari query string; nilai yang tidak dikenal diabaikan. */
export function parseFilterProdi(params: URLSearchParams): FilterProdi {
   const f: FilterProdi = {};
   const jenjang = params.get("jenjang");
   if (isJenjang(jenjang)) f.jenjang = jenjang;
   const fakultas = params.get("fakultas")?.trim() ?? null;
   if (isUuid(fakultas)) f.idFakultas = fakultas;
   const q = params.get("q");
   if (q) f.q = q;
   return f;
}
