export const getAllRepository = async (prisma: any, take: number, skip: number) => {
   const [data, total] = await Promise.all([
      prisma.konsentrasi_program_studi.findMany({
         take,
         skip: take * skip,
         select: {
            id: true,
            kode: true,
            nama: true,
            nama_en: true,
            program_studi: {
               select: {
                  nama: true,
                  tingkat_pend: {
                     select: {
                        jenjang: true,
                     },
                  },
               },
            },
         },
      }),
      prisma.konsentrasi_program_studi.count(),
   ]);

   return { data, total };
};

export const getDetailRepository = async (prisma: any, id: string) => {
   return await prisma.konsentrasi_program_studi.findUnique({
      where: { id },
      select: {
         id: true,
         id_program_studi: true,
         kode: true,
         nama: true,
         nama_en: true,
      },
   });
};

export const checkDuplicateKodeRepository = async (prisma: any, id_program_studi: string, kode: string) => {
   return await prisma.konsentrasi_program_studi.count({
      where: {
         id_program_studi,
         kode: {
            equals: kode,
            mode: "insensitive",
         },
      },
   });
};

export const checkUpdateDuplicateKodeRepository = async (prisma: any, id: string, id_program_studi: string, kode: string) => {
   return await prisma.konsentrasi_program_studi.count({
      where: {
         id_program_studi,
         kode: {
            equals: kode,
            mode: "insensitive",
         },
         id: { not: id },
      },
   });
};

export const createRepository = async (prisma: any, data: Record<string, any>) => {
   return await prisma.konsentrasi_program_studi.create({ data });
};

export const updateRepository = async (prisma: any, id: string, data: Record<string, any>) => {
   return await prisma.konsentrasi_program_studi.update({
      where: { id },
      data,
   });
};

export const deleteRepository = async (prisma: any, id: string) => {
   return await prisma.konsentrasi_program_studi.delete({
      where: { id },
   });
};

export const getOptionsRepository = async (prisma: any) => {
   return await prisma.program_studi.findMany({
      select: {
         id: true,
         nama: true,
         tingkat_pend: {
            select: {
               jenjang: true,
            },
         },
      },
      orderBy: [
         {
            tingkat_pend: {
               jenjang: "asc",
            },
         },
         {
            nama: "asc",
         },
      ],
   });
};
