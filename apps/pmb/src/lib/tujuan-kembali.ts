/** Path internal dari parameter `kembali`; `null` bila kosong atau mengarah ke luar aplikasi (open redirect). */
export const tujuanKembali = (nilai: string | null): string | null => (nilai && /^\/(?![/\\])/.test(nilai) ? nilai : null);
