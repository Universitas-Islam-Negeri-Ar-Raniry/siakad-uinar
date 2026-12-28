export interface FilterParams {
   id_periode: number;
   id_program_studi: string;
   id_status_mahasiswa: string;
}

export const id_status_semester = {
   type: "object",
   required: ["id_status_semester"],
   properties: {
      id_status_semester: { type: "string", format: "uuid" },
   },
};
