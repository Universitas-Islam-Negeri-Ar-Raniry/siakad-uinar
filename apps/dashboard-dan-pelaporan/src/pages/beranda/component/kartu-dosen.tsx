import { formatAngka, formatDesimal, type Dashboard } from "../utils";
import Angka from "./angka";
import Kartu from "./kartu";

export default function KartuDosen({ data }: Readonly<{ data: Dashboard["dosen"] }>) {
   return (
      <Kartu judul="Dosen" keterangan="Dosen yang mengajar pada periode ini">
         <dl className="grid grid-cols-2 gap-4">
            <Angka label="Dosen pengajar" nilai={formatAngka(data.dosen)} />
            <Angka label="Kelas kuliah" nilai={formatAngka(data.kelas)} />
            <div className="col-span-2 border-t pt-4">
               <Angka label="Mahasiswa aktif per dosen pengajar" nilai={formatDesimal(data.rasio_mahasiswa, 1)} />
            </div>
         </dl>
      </Kartu>
   );
}
