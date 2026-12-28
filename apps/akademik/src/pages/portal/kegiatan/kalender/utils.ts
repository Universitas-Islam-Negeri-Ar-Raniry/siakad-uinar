import type { KegiatanAkademik } from "@/lib/types/kegiatan_akademik";
import type { LiburAkademik } from "@/lib/types/libur_akademik";
import type { Periode } from "@/lib/types/periode";

export const endpoint = "/portal/kegiatan/kalender";

export interface ContentOptions {
   kegiatan_akademik?: KegiatanAkademik[];
   libur_akademik?: LiburAkademik[];
   periode?: Periode[];
}
