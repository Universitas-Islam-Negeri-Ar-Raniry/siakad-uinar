import { Navigate } from "react-router-dom";

/** Halaman awal portal mahasiswa adalah beranda. */
export default function Index() {
   return <Navigate to="/beranda" replace />;
}
