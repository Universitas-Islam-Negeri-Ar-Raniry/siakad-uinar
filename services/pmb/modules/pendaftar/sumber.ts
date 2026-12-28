/** Asal pembuatan pendaftar: akun portal bila ada `id_auth_user`, selain itu dibuat admin. */
export const tentukanSumber = (opsi: { id_auth_user?: string; sumber?: "IMPORT" }): "PORTAL" | "ADMIN" | "IMPORT" => {
   if (opsi.sumber === "IMPORT") return "IMPORT";
   return opsi.id_auth_user ? "PORTAL" : "ADMIN";
};
