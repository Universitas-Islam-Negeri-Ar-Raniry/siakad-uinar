import { Badge } from "@/components/ui/badge";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { formatTanggalID } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { endpoint, type PendaftarDetail } from "../../../utils";

type DataNilaiPendaftar = {
   tahapan: { nama: string; bernilai: boolean; persentase: number; wajib: boolean; hadir: boolean | null; nilai: number | null }[];
   nilai_akhir: number | null;
   alasan: string | null;
   keputusan: { ditetapkan_pada: string; prodi: string | null } | null;
   daftar_ulang: {
      status: "MENUNGGU_PEMBAYARAN" | "LUNAS";
      nim: string | null;
      dikonfirmasi_pada: string;
      lunas_pada: string | null;
      catatan_pembayaran: string | null;
   } | null;
};

const kehadiran = (hadir: boolean | null) => (hadir === null ? "Belum diisi" : hadir ? "Hadir" : "Tidak hadir");

export default function NilaiKelulusan({ content }: Readonly<{ content?: PendaftarDetail }>) {
   const { content: data, isLoading, error } = useGetQueryDetail<DataNilaiPendaftar>({ endpoint: `${endpoint}/nilai`, id: content?.id });

   return (
      <FieldSet>
         <div className="space-y-1">
            <FieldLegend>Nilai & Kelulusan</FieldLegend>
            <FieldDescription>Nilai per tahapan dan keputusan kelulusan yang sudah ditetapkan panitia.</FieldDescription>
         </div>
         <Skeleton loading={isLoading} name="pendaftar_detail_nilai">
            {error ? (
               <p className="text-sm text-destructive">Nilai pendaftar gagal dimuat.</p>
            ) : (
               <div className="space-y-3">
                  <div className="flex flex-wrap gap-2 text-sm">
                     <Badge variant="outline" className="tabular-nums">
                        Nilai akhir: {data?.nilai_akhir ?? "-"}
                     </Badge>
                     {data?.keputusan ? (
                        <Badge variant={data.keputusan.prodi ? "default" : "secondary"}>
                           {data.keputusan.prodi ? `Diterima: ${data.keputusan.prodi}` : "Tidak diterima"} ({formatTanggalID(data.keputusan.ditetapkan_pada)})
                        </Badge>
                     ) : (
                        <Badge variant="outline">Kelulusan belum ditetapkan</Badge>
                     )}
                  </div>
                  {data?.alasan && <p className="text-sm text-muted-foreground">{data.alasan}</p>}
                  {data?.keputusan?.prodi && (
                     <div className="rounded-lg border p-3 text-sm">
                        <div className="mb-1 font-medium">Daftar ulang</div>
                        {data.daftar_ulang ? (
                           <dl className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
                              <dt className="text-muted-foreground">Status</dt>
                              <dd>{data.daftar_ulang.status === "LUNAS" ? "Lunas" : "Menunggu pembayaran"}</dd>
                              <dt className="text-muted-foreground">NIM</dt>
                              <dd className="font-medium tabular-nums">{data.daftar_ulang.nim ?? "-"}</dd>
                              <dt className="text-muted-foreground">Konfirmasi</dt>
                              <dd>{formatTanggalID(data.daftar_ulang.dikonfirmasi_pada)}</dd>
                              {data.daftar_ulang.lunas_pada && (
                                 <>
                                    <dt className="text-muted-foreground">Lunas</dt>
                                    <dd>{formatTanggalID(data.daftar_ulang.lunas_pada)}</dd>
                                    <dt className="text-muted-foreground">Catatan pembayaran</dt>
                                    <dd className="break-words">{data.daftar_ulang.catatan_pembayaran ?? "-"}</dd>
                                 </>
                              )}
                           </dl>
                        ) : (
                           <p className="text-muted-foreground">Belum daftar ulang.</p>
                        )}
                     </div>
                  )}
                  {(data?.tahapan?.length ?? 0) > 0 && (
                     <div className="overflow-x-auto rounded-lg border">
                        <Table>
                           <TableHeader>
                              <TableRow>
                                 <TableHead>Tahapan</TableHead>
                                 <TableHead className="text-right">Bobot</TableHead>
                                 <TableHead>Kehadiran</TableHead>
                                 <TableHead className="text-right">Nilai</TableHead>
                              </TableRow>
                           </TableHeader>
                           <TableBody>
                              {data?.tahapan.map((t) => (
                                 <TableRow key={t.nama}>
                                    <TableCell>
                                       {t.nama}
                                       {t.wajib && <span className="text-xs text-muted-foreground"> (wajib)</span>}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">{t.bernilai ? `${t.persentase}%` : "-"}</TableCell>
                                    <TableCell>{kehadiran(t.hadir)}</TableCell>
                                    <TableCell className="text-right tabular-nums">{t.bernilai ? (t.nilai ?? "-") : "-"}</TableCell>
                                 </TableRow>
                              ))}
                           </TableBody>
                        </Table>
                     </div>
                  )}
               </div>
            )}
         </Skeleton>
      </FieldSet>
   );
}
