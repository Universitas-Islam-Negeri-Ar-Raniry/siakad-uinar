import type { PenggunaModuleAkses } from "./pengguna_module_akses";

export interface Pengguna {
   username: string;
   role_akses: string;
   pengguna_module_akses: PenggunaModuleAkses[];
}

export type PenggunaPayload = Omit<
   Pengguna,
   "pengguna_module_akses"
>;

export interface PenggunaFormValues {
   username: string;
   role_akses: string;
}

export const penggunaFormDefaults: PenggunaFormValues = {
   username: "",
   role_akses: "",
};

export const mapPenggunaToFormValues = (value: Partial<PenggunaPayload> | null | undefined): PenggunaFormValues => ({
   username: String(value?.username ?? ""),
   role_akses: String(value?.role_akses ?? ""),
});
