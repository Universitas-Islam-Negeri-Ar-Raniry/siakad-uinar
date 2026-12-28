export const endpoint = "/perkuliahan/kelas/monitoring-ruang";

export type MonitoringRuangDetail = {
   id: number;
   ruang: string;
   gedung: string;
   kapasitas: number;
   jadwal: number;
   jam: number;
   utilisasi: number;
};

export type MonitoringRuang = {
   periode: { id_periode: number; nama: string } | null;
   summary: {
      totalRuang: number;
      totalRuangAktif: number;
      utilisasi: number;
      utilisasiDelta: number | null;
      totalJadwal: number;
      totalJam: number;
      rataRataJam: number;
   };
   utilisasiPerHari: { label: string; value: number }[];
   statusRuang: {
      digunakan: number;
      kosong: number;
      tidakAktif: number;
      kapasitas: number;
      persentaseDigunakan: number;
      persentaseKosong: number;
      persentaseTidakAktif: number;
   };
   ruangTertinggi: MonitoringRuangDetail[];
   detail: MonitoringRuangDetail[];
};
