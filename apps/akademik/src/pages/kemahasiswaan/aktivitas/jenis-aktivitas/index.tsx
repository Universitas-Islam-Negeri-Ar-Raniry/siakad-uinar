import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import { endpoint } from "./utls";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";

export default function Index() {
   const columns = defineColumns<JenisAktivitasMahasiswa>()([
      {
         accessorKey: "id",
         header: "id",
         meta: { className: "text-center w-20" },
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
   ]);

   return <CardTable title="Jenis Aktivitas" endpoint={endpoint} columns={columns} />;
}
