export type StatusEnum = "potensi_do" | "melebihi_masa_studi" | "ipk_2";

export interface GetAllFilter {
   take: number;
   skip: number;
   search: string;
   id_periode_masuk: number;
   id_prodi: string;
   id_fakultas?: string;
   status: StatusEnum;
}
