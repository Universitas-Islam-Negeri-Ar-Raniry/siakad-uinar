import type { Pengguna } from "./pengguna";

export interface PenggunaModuleAkses {
   username: string;
   module_slug: string;
   pengguna: Pengguna;
}

export type PenggunaModuleAksesPayload = Omit<
   PenggunaModuleAkses,
   "pengguna"
>;

export interface PenggunaModuleAksesFormValues {
   username: string;
   module_slug: string;
}

export const penggunaModuleAksesFormDefaults: PenggunaModuleAksesFormValues = {
   username: "",
   module_slug: "",
};

export const mapPenggunaModuleAksesToFormValues = (value: Partial<PenggunaModuleAksesPayload> | null | undefined): PenggunaModuleAksesFormValues => ({
   username: String(value?.username ?? ""),
   module_slug: String(value?.module_slug ?? ""),
});
