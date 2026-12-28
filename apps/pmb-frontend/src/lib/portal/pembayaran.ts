import type { StatusTagihanFormulir } from "./types";

export function tampilanTagihanFormulir(status: StatusTagihanFormulir, nomorTagihan: string | null) {
   return {
      nomorTagihan: nomorTagihan ?? "Nomor tagihan akan tersedia segera",
      pesanBatas: status === "KEDALUWARSA" ? "Batas pembayaran sudah lewat. Hubungi panitia PMB untuk mendapatkan arahan." : null,
   };
}
