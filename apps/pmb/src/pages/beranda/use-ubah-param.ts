import { useLocation, useNavigate } from "react-router-dom";
import { ubahFilter } from "./utils";

/** Ubah satu query param tanpa membuang hash tab aktif (`setSearchParams` menghapus hash). */
export const useUbahParam = () => {
   const { search, hash } = useLocation();
   const navigate = useNavigate();
   return (key: string, value: string) => navigate({ search: ubahFilter(search, key, value).toString(), hash }, { replace: true });
};
