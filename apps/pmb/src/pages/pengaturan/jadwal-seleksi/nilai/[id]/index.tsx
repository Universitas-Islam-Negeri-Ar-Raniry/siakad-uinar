import { isiNilaiPath } from "@/pages/seleksi/pengisian-nilai/utils";
import { Navigate, useParams } from "react-router-dom";

/** Rute lama input nilai; halaman pindah ke menu Seleksi › Pengisian Nilai. */
export default function Page() {
   const { id = "" } = useParams();
   return <Navigate replace to={isiNilaiPath(id)} />;
}
