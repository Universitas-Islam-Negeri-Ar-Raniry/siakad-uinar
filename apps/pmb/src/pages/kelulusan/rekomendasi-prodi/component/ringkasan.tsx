import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn, formatNumber, formatTanggalID } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Lock, RotateCw, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { sisaKuota, type RingkasanRekomendasi } from "../utils";

type Props = { data: RingkasanRekomendasi | undefined; isLoading: boolean; error: unknown; refetch: () => unknown };

const KARTU: { key: "peserta" | "sudah" | "belum" | "beda_saran"; label: string; aksen?: boolean }[] = [
   { key: "peserta", label: "Peserta" },
   { key: "sudah", label: "Sudah direkomendasikan", aksen: true },
   { key: "belum", label: "Belum direkomendasikan" },
   { key: "beda_saran", label: "Berbeda dari saran sistem" },
];

function Banner({ icon, children }: Readonly<{ icon: ReactNode; children: ReactNode }>) {
   return (
      <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm" role="status">
         <span className="mt-0.5 shrink-0 [&>svg]:size-4">{icon}</span>
         <span>{children}</span>
      </div>
   );
}

export default function Ringkasan({ data, isLoading, error, refetch }: Readonly<Props>) {
   const lingkup = data?.lingkup ?? null;
   if (error) {
      return (
         <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <span>Ringkasan rekomendasi gagal dimuat.</span>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
               <RotateCw aria-hidden="true" />
               Muat ulang
            </Button>
         </div>
      );
   }

   return (
      <Skeleton loading={isLoading} name="kelulusan_rekomendasi_prodi_ringkasan">
         <div className="space-y-3">
            {lingkup?.alasan_kunci ? <Banner icon={<Lock />}>{lingkup.alasan_kunci}</Banner> : null}
            {lingkup?.ditetapkan && !lingkup.alasan_kunci ? (
               <Banner icon={<TriangleAlert />}>
                  Kelulusan jenis program ini sudah ditetapkan {formatTanggalID(lingkup.ditetapkan.pada, "dd MMM yyyy HH:mm")}. Perubahan rekomendasi berlaku setelah
                  ditetapkan ulang di tab Kelulusan periode.
               </Banner>
            ) : null}
            {lingkup?.kuota_kosong.length ? (
               <Banner icon={<TriangleAlert />}>Kuota belum diisi: {lingkup.kuota_kosong.join(", ")}. Saran sistem tidak dihitung.</Banner>
            ) : null}
            {lingkup?.tanpa_tahapan ? <Banner icon={<TriangleAlert />}>Tidak ada tahapan bernilai; tentukan rekomendasi manual.</Banner> : null}

            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
               {KARTU.map(({ key, label, aksen }) => (
                  <Card key={key} className="py-3">
                     <CardContent className="px-4">
                        <div className="text-sm text-muted-foreground">{label}</div>
                        <div className={cn("text-2xl font-semibold tabular-nums", aksen && "text-primary")}>{formatNumber(data?.[key] ?? 0)}</div>
                     </CardContent>
                  </Card>
               ))}
            </div>

            {lingkup?.prodi.length ? (
               <Card className="py-0">
                  <CardContent className="max-h-80 overflow-auto px-0">
                     <Table>
                        <TableHeader>
                           <TableRow>
                              <TableHead className="pl-4">Program studi</TableHead>
                              <TableHead className="text-right">Kuota</TableHead>
                              <TableHead className="text-right">Direkomendasikan</TableHead>
                              <TableHead className="pr-4 text-right">Sisa</TableHead>
                           </TableRow>
                        </TableHeader>
                        <TableBody>
                           {lingkup.prodi.map((p) => {
                              const sisa = sisaKuota(p);
                              return (
                                 <TableRow key={p.id_program_studi}>
                                    <TableCell className="pl-4">{p.nama}</TableCell>
                                    <TableCell className="text-right tabular-nums">{p.kuota === null ? "—" : formatNumber(p.kuota)}</TableCell>
                                    <TableCell className="text-right tabular-nums">{formatNumber(p.direkomendasikan)}</TableCell>
                                    <TableCell className={cn("pr-4 text-right tabular-nums", sisa !== null && sisa < 0 && "text-destructive")}>
                                       {sisa === null ? "—" : sisa < 0 ? `${formatNumber(sisa)} (melebihi kuota)` : formatNumber(sisa)}
                                    </TableCell>
                                 </TableRow>
                              );
                           })}
                        </TableBody>
                     </Table>
                  </CardContent>
               </Card>
            ) : null}
         </div>
      </Skeleton>
   );
}
