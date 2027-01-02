import type { Prisma } from "../../../generated/prisma/client";

export const selectProgramStudi = {
   nama: true,
   tingkat_pend: {
      select: {
         jenjang: true,
      },
   },
} satisfies Prisma.program_studiSelect;

type ProgramStudi = Prisma.program_studiGetPayload<{ select: typeof selectProgramStudi }>;

export const formatProgramStudi = ({ nama, tingkat_pend }: ProgramStudi): string => `${tingkat_pend.jenjang} - ${nama}`;
