import type { Fakultas } from "@/lib/types/fakultas";
import type { ProgramStudi } from "@/lib/types/program_studi";

export const endpoint = "/portal/pengumuman";

export interface ContentOptions {
   fakultas?: Fakultas[];
   program_studi?: ProgramStudi[];
}
