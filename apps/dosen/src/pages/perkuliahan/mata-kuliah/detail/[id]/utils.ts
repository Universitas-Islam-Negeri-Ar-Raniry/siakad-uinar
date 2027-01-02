/** Jumlah persentase, dibulatkan dua angka agar tidak menjadi 99,99999. */
export const jumlahkan = (nilai: number[]): number => Number(nilai.reduce((total, item) => total + item, 0).toFixed(2));
