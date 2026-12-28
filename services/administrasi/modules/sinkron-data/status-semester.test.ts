import { expect, test } from "bun:test";
import { petakanStatusSemester, type SevimaPerwalian } from "./status-semester";

const referensi = { periode: new Set([20253, 20261]), status: new Set(["A", "C"]) };
const semester = (ubah: Partial<SevimaPerwalian> = {}): SevimaPerwalian => ({
   id_periode: "20253",
   id_status_mahasiswa: "A",
   semester_mahasiswa: "6",
   ips: "3.78",
   ipk: "3.76",
   ipk_lulus: "3.75",
   sks_semester: "6",
   sks_total: "135",
   sks_lulus: "133",
   is_deleted: "0",
   ...ubah,
});

test("perwalian dipetakan ke kolom status semester", () => {
   expect(petakanStatusSemester("rp", [semester()], referensi)).toEqual({
      baris: [
         {
            id_riwayat_pendidikan: "rp",
            id_semester: 20253,
            id_status_mahasiswa: "A",
            semester: 6,
            ips: 3.78,
            ipk: 3.76,
            ipk_lulus: 3.75,
            sks_semester: 6,
            total_sks: 135,
            total_sks_lulus: 133,
         },
      ],
      tidakDikenal: [],
   });
});

test("nilai kosong atau tidak sah tidak dianggap nol, tetapi nol tetap nol", () => {
   const { baris } = petakanStatusSemester("rp", [semester({ ips: "", ipk: "abc", sks_total: "1000", ipk_lulus: "0.00" })], referensi);

   expect(baris[0]).toMatchObject({ ips: undefined, ipk: undefined, total_sks: undefined, ipk_lulus: 0 });
});

test("baris terhapus diabaikan, periode dan status tidak dikenal dilewati dan disebut sekali", () => {
   const data = [
      semester({ is_deleted: "1", id_periode: "1" }),
      semester({ id_periode: "19001" }),
      semester({ id_periode: "19001" }),
      semester({ id_status_mahasiswa: "L" }),
   ];

   expect(petakanStatusSemester("rp", data, referensi)).toEqual({ baris: [], tidakDikenal: ["periode 19001", "status L"] });
});
