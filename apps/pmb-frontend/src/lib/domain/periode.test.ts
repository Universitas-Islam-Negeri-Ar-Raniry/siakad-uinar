import { expect, test } from "bun:test";
import { periodeDibukaUntukDaftar, filterPeriode, getStatusPeriode, parseFilterPeriode, parseTanggal, selectPeriodeTampil } from "./periode";
import { makePeriode } from "@/test/factories";

const p = (m: string, b: string) => ({ tanggal_mulai: m, tanggal_berakhir: b });
const today = new Date(2026, 11, 7, 15, 30);

test("hari mulai = buka", () => expect(getStatusPeriode(p("2026-12-07", "2026-12-31"), today)).toBe("buka"));
test("hari berakhir = buka", () => expect(getStatusPeriode(p("2026-11-01", "2026-12-07"), today)).toBe("buka"));
test("sebelum mulai = akan_dibuka", () => expect(getStatusPeriode(p("2026-12-08", "2026-12-31"), today)).toBe("akan_dibuka"));
test("setelah berakhir = tutup", () => expect(getStatusPeriode(p("2026-11-01", "2026-12-06"), today)).toBe("tutup"));

test("parseTanggal lokal", () => {
   const d = parseTanggal("2026-12-07");
   expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 11, 7, 0]);
   const iso = parseTanggal("2026-12-07T00:00:00.000Z");
   expect([iso.getFullYear(), iso.getMonth(), iso.getDate(), iso.getHours()]).toEqual([2026, 11, 7, 0]);
});

test("selectPeriodeTampil buang nonaktif dan urutkan buka → akan → tutup", () => {
   const list = [
      makePeriode({ id: "tutup", tanggal_mulai: "2026-10-01", tanggal_berakhir: "2026-11-01" }),
      makePeriode({ id: "akan2", tanggal_mulai: "2027-02-01", tanggal_berakhir: "2027-03-01" }),
      makePeriode({ id: "off", status: "nonaktif" }),
      makePeriode({ id: "buka", tanggal_mulai: "2026-12-01", tanggal_berakhir: "2026-12-31" }),
      makePeriode({ id: "akan1", tanggal_mulai: "2027-01-01", tanggal_berakhir: "2027-02-01" }),
   ];
   expect(selectPeriodeTampil(list, today).map((x) => x.id)).toEqual(["buka", "akan1", "akan2", "tutup"]);
});

test("filterPeriode status + jenjang + jalur", () => {
   const list = [
      makePeriode({ id: "a", jenjang: "S1" }),
      makePeriode({ id: "b", jenjang: "S2" }),
      makePeriode({ id: "c", jenjang: "S1", tanggal_mulai: "2027-01-01", tanggal_berakhir: "2027-02-01" }),
      makePeriode({ id: "d", jenjang: "S1", jalur: { id: 9, nama: "Lain", keterangan: null } }),
   ];
   expect(filterPeriode(list, { status: "buka", jenjang: "S1", idJalur: 1 }, today).map((x) => x.id)).toEqual(["a"]);
   expect(filterPeriode(list, {}, today)).toHaveLength(4);
});

test("parseFilterPeriode abaikan nilai tak valid", () => {
   expect(parseFilterPeriode(new URLSearchParams("status=x&jenjang=S2&jalur=nan"))).toEqual({ jenjang: "S2" });
   expect(parseFilterPeriode(new URLSearchParams("status=buka&jalur=3"))).toEqual({ status: "buka", idJalur: 3 });
});

test("periodeDibukaUntukDaftar buang khusus_klaim dan yang tidak berstatus buka", () => {
   const list = [
      makePeriode({ id: "biasa", tanggal_mulai: "2026-12-01", tanggal_berakhir: "2026-12-31" }),
      makePeriode({ id: "klaim", khusus_klaim: true, tanggal_mulai: "2026-12-01", tanggal_berakhir: "2026-12-31" }),
      makePeriode({ id: "tutup", tanggal_mulai: "2026-10-01", tanggal_berakhir: "2026-11-01" }),
   ];
   expect(periodeDibukaUntukDaftar(list, today).map((x) => x.id)).toEqual(["biasa"]);
});

test("selectPeriodeTampil buang periode khusus klaim", () => {
   const list = [makePeriode({ id: "biasa" }), makePeriode({ id: "klaim", khusus_klaim: true })];
   expect(selectPeriodeTampil(list, today).map((x) => x.id)).toEqual(["biasa"]);
});
