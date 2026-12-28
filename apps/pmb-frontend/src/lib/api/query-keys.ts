export const qk = {
   prodi: ["prodi"],
   prodiDetail: (id: string) => ["prodi", id],
   periode: ["periode"],
   periodeDetail: (id: string) => ["periode", id],
   pengumuman: ["pengumuman"],
   pengumumanDetail: (id: string) => ["pengumuman", id],
} as const;
