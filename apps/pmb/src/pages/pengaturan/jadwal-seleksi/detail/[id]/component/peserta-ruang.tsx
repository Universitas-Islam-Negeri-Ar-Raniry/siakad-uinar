import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { SelectControl } from "@/components/forms/select-control";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Skeleton } from "boneyard-js/react";
import { UserMinus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { endpoint } from "../../../utils";
import { kirim, labelRuang, muatUlangJadwal, pesanGagal, ruangEndpoint, type PesertaRuang, type RuangJadwal } from "./ruang-api";

/** Peserta satu ruang: pindah ke ruang lain (boleh melebihi kapasitas, dengan peringatan) atau keluarkan. */
export default function PesertaRuangTabel({ idJadwal, ruang, semuaRuang }: Readonly<{ idJadwal: string; ruang: RuangJadwal; semuaRuang: RuangJadwal[] }>) {
   const { content, isLoading } = useGetQueryDetail<PesertaRuang[]>({ endpoint: ruangEndpoint(idJadwal), id: `${ruang.id}/peserta` });
   const peserta = Array.isArray(content) ? content : [];
   const [sibuk, setSibuk] = useState<string | null>(null);
   const ruangLain = semuaRuang.filter((item) => item.id !== ruang.id);

   const jalankan = async (idPendaftar: string, aksi: () => Promise<{ message?: string }>) => {
      setSibuk(idPendaftar);
      try {
         const hasil = await aksi();
         toast.success(hasil.message ?? "Perubahan disimpan.");
      } catch (error) {
         toast.error(pesanGagal(error, "Perubahan gagal disimpan."));
      } finally {
         setSibuk(null);
         await muatUlangJadwal(idJadwal);
      }
   };

   const pindah = (p: PesertaRuang, idTujuan: string) =>
      jalankan(p.id_pendaftar, async () => {
         const hasil = await kirim<{ melebihi_kapasitas: boolean }>(`${endpoint}/${idJadwal}/peserta/${p.id_pendaftar}`, "PUT", {
            id_ruang_jadwal_seleksi: idTujuan,
         });
         if (hasil.data?.melebihi_kapasitas) toast.warning("Ruang tujuan kini melebihi kapasitasnya.");
         return hasil;
      });

   const keluarkan = (p: PesertaRuang) => jalankan(p.id_pendaftar, () => kirim(`${endpoint}/${idJadwal}/peserta/${p.id_pendaftar}`, "DELETE"));

   return (
      <Skeleton loading={isLoading} name="pengaturan_jadwal_seleksi_peserta_ruang">
         {peserta.length === 0 ? (
            <Empty className="border border-dashed py-6">
               <EmptyHeader>
                  <EmptyTitle>Belum ada peserta</EmptyTitle>
                  <EmptyDescription>Tekan "Bagi peserta" untuk menempatkan peserta terverifikasi ke ruang ini.</EmptyDescription>
               </EmptyHeader>
            </Empty>
         ) : (
            <div className="overflow-x-auto rounded-md border">
               <Table>
                  <TableHeader>
                     <TableRow>
                        <TableHead className="w-12">No</TableHead>
                        <TableHead>No. Ujian</TableHead>
                        <TableHead>Nama</TableHead>
                        <TableHead className="w-64">Pindah ke</TableHead>
                        <TableHead className="w-12" />
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {peserta.map((p, index) => (
                        <TableRow key={p.id_pendaftar}>
                           <TableCell className="tabular-nums">{index + 1}</TableCell>
                           <TableCell className="font-mono tabular-nums">{p.kode_pendaftar}</TableCell>
                           <TableCell className="whitespace-normal">
                              {p.nama_mahasiswa}
                              {!p.layak && (
                                 <Badge variant="outline" className="ml-2">
                                    Tidak lagi memenuhi syarat
                                 </Badge>
                              )}
                           </TableCell>
                           <TableCell>
                              <SelectControl
                                 size="sm"
                                 value=""
                                 disabled={sibuk !== null || ruangLain.length === 0}
                                 onChange={(idTujuan) => void pindah(p, idTujuan)}
                                 aria-label={`Pindahkan ${p.nama_mahasiswa}`}
                                 placeholder={ruangLain.length ? "Pilih ruang" : "Tidak ada ruang lain"}
                                 options={ruangLain.map((item) => ({
                                    value: item.id,
                                    label: `${labelRuang(item)} (${item.terisi}/${item.kapasitas})${item.terisi >= item.kapasitas ? " · penuh" : ""}`,
                                 }))}
                              />
                           </TableCell>
                           <TableCell>
                              <Tooltip>
                                 <TooltipTrigger asChild>
                                    <Button
                                       size="icon"
                                       variant="ghost"
                                       disabled={sibuk !== null}
                                       onClick={() => void keluarkan(p)}
                                       aria-label={`Keluarkan ${p.nama_mahasiswa} dari ruang`}
                                    >
                                       {sibuk === p.id_pendaftar ? <Spinner /> : <UserMinus />}
                                    </Button>
                                 </TooltipTrigger>
                                 <TooltipContent>Keluarkan dari ruang</TooltipContent>
                              </Tooltip>
                           </TableCell>
                        </TableRow>
                     ))}
                  </TableBody>
               </Table>
            </div>
         )}
      </Skeleton>
   );
}
