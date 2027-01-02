import { DataTable } from "@/components/data-table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const columns = ["NIM", "nama mahasiswa", "NIP", "nama pembimbing", "topik", "post terakhir", "KRS disetujui", "status", "aksi"].map((header) => ({
   id: header,
   header,
}));

export default function Index() {
   return (
      <Card>
         <CardHeader>
            <CardTitle>Konsultasi</CardTitle>
            <CardDescription>Konsultasi akademik mahasiswa bimbingan Anda, termasuk validasi KRS.</CardDescription>
         </CardHeader>
         <CardContent className="space-y-5">
            <Alert role="note">
               <AlertDescription>
                  Konsultasi dengan pembimbing akademik belum dapat dilakukan melalui SIAKAD, jadi belum ada konsultasi yang dapat ditampilkan.
               </AlertDescription>
            </Alert>
            {/* Konsultasi pembimbing akademik belum disimpan di SIAKAD, jadi tabelnya selalu kosong. */}
            <DataTable
               columns={columns}
               showTotal={false}
               emptyText="Data kosong"
               className="[&_th]:border-b-2 [&_th]:bg-muted [&_th]:px-1.5 [&_th]:text-center [&_th]:text-foreground [&_th]:tracking-normal"
            />
         </CardContent>
      </Card>
   );
}
