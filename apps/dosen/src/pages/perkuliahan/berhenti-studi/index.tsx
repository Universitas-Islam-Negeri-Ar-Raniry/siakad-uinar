import { DataTable } from "@/components/data-table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const columns = ["mahasiswa", "periode", "jenis pengajuan", "status akademik", "status", "aksi"].map((header) => ({ id: header, header }));

export default function Index() {
   return (
      <Card>
         <CardHeader>
            <CardTitle>Berhenti Studi</CardTitle>
            <CardDescription>Pengajuan cuti dan pengunduran diri mahasiswa bimbingan Anda.</CardDescription>
         </CardHeader>
         <CardContent className="space-y-5">
            <Alert role="note">
               <AlertDescription>
                  Pengajuan berhenti studi belum dapat dilakukan melalui SIAKAD, jadi belum ada pengajuan yang dapat ditampilkan.
               </AlertDescription>
            </Alert>
            {/* Pengajuan berhenti studi belum disimpan di SIAKAD, jadi tabelnya selalu kosong. */}
            <DataTable
               columns={columns}
               showTotal={false}
               emptyText="Data kosong"
               className="[&_th]:border-b-2 [&_th]:bg-muted [&_th]:text-center [&_th]:text-foreground"
            />
         </CardContent>
      </Card>
   );
}
