import { expect, test } from "bun:test";
import { susunCsv } from "./csv";

test("susunCsv mengutip koma dan tanda kutip, nilai kosong tetap kosong", () => {
   expect(
      susunCsv([
         ["Prodi", "IPK"],
         ['S1 "A", B', 3.5],
         ["S1 C", null],
      ]),
   ).toBe('Prodi,IPK\n"S1 ""A"", B",3.5\nS1 C,');
});
