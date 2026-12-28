import type { DetailPendaftaran } from "./types";

export function daftarKelengkapan(data: DetailPendaftaran) {
   const { kelengkapan: k, jumlah_pilihan_wajib } = data;
   return [
      { kunci: "biodata", label: "Biodata", selesai: true },
      ...(data.tagihan_formulir ? [{ kunci: "bayar", label: "Pembayaran formulir", selesai: k.bayar_formulir }] : []),
      { kunci: "foto", label: "Pas foto", selesai: k.foto },
      ...(k.berkas_wajib > 0
         ? [
              {
                 kunci: "berkas",
                 label: `Berkas administrasi wajib (${k.berkas_terisi} dari ${k.berkas_wajib})`,
                 selesai: k.berkas_terisi >= k.berkas_wajib,
              },
           ]
         : []),
      { kunci: "ayah", label: "Data ayah", selesai: k.ayah },
      { kunci: "ibu", label: "Data ibu", selesai: k.ibu },
      { kunci: "pendidikan", label: "Pendidikan terakhir", selesai: k.pendidikan },
      ...(data.jalur === "NASIONAL"
         ? []
         : [
              {
                 kunci: "pilihan",
                 label: `Pilihan program studi (minimal ${jumlah_pilihan_wajib})`,
                 selesai: k.jumlah_pilihan >= jumlah_pilihan_wajib,
              },
           ]),
   ];
}
