import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import Combobox from "@/components/forms/combobox";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { FieldDescription, FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { Item, ItemActions, ItemContent, ItemDescription, ItemFooter, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Skeleton } from "boneyard-js/react";
import { ArrowDown, ArrowLeft, ArrowUp, ChevronDown, DoorOpen, Plus, Printer, RotateCw, Shuffle, Trash2, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useFormOptions } from "../../component/use-form-options";
import { endpoint } from "../../utils";
import PesertaRuangTabel from "./component/peserta-ruang";
import { bukaDaftarHadir, kirim, labelRuang, muatUlangJadwal, pesanGagal, ruangEndpoint, type DataRuang, type RuangJadwal } from "./component/ruang-api";

function BarisRuang({
   idJadwal,
   ruang,
   semuaRuang,
   index,
   sibuk,
   onGeser,
   onHapus,
}: Readonly<{
   idJadwal: string;
   ruang: RuangJadwal;
   semuaRuang: RuangJadwal[];
   index: number;
   sibuk: boolean;
   onGeser: (dari: number, ke: number) => void;
   onHapus: (ruang: RuangJadwal) => void;
}>) {
   const [terbuka, setTerbuka] = useState(false);
   const [mencetak, setMencetak] = useState(false);
   const melebihi = ruang.terisi > ruang.kapasitas;

   const cetak = async () => {
      setMencetak(true);
      try {
         await bukaDaftarHadir(idJadwal, ruang.id);
      } catch (error) {
         toast.error(error instanceof Error ? error.message : "Daftar hadir gagal dibuat.");
      } finally {
         setMencetak(false);
      }
   };

   return (
      <Item variant="outline">
         <ItemContent>
            <ItemTitle>
               <span className="tabular-nums text-muted-foreground">{index + 1}.</span> {labelRuang(ruang)}
               <Badge variant={melebihi ? "destructive" : ruang.terisi >= ruang.kapasitas ? "secondary" : "outline"} className="tabular-nums">
                  {ruang.terisi}/{ruang.kapasitas}
               </Badge>
            </ItemTitle>
            <ItemDescription>{melebihi ? "Terisi melebihi kapasitas ruang." : `Sisa ${Math.max(0, ruang.kapasitas - ruang.terisi)} kursi.`}</ItemDescription>
         </ItemContent>
         <ItemActions className="flex-wrap">
            <Button size="icon" variant="outline" disabled={sibuk || index === 0} onClick={() => onGeser(index, index - 1)} aria-label="Naikkan urutan">
               <ArrowUp />
            </Button>
            <Button
               size="icon"
               variant="outline"
               disabled={sibuk || index === semuaRuang.length - 1}
               onClick={() => onGeser(index, index + 1)}
               aria-label="Turunkan urutan"
            >
               <ArrowDown />
            </Button>
            <Button size="sm" variant="outline" disabled={mencetak || ruang.terisi === 0} onClick={() => void cetak()}>
               {mencetak ? <Spinner /> : <Printer />} Daftar hadir
            </Button>
            <Tooltip>
               <TooltipTrigger asChild>
                  {/* span agar tooltip tetap muncul saat tombol nonaktif */}
                  <span>
                     <Button
                        size="icon"
                        variant="outline"
                        disabled={sibuk || ruang.terisi > 0}
                        onClick={() => onHapus(ruang)}
                        aria-label={`Hapus ruang ${ruang.kode}`}
                     >
                        <Trash2 />
                     </Button>
                  </span>
               </TooltipTrigger>
               <TooltipContent>{ruang.terisi > 0 ? "Keluarkan semua peserta dulu." : "Hapus ruang dari jadwal"}</TooltipContent>
            </Tooltip>
         </ItemActions>
         <ItemFooter className="block">
            <Collapsible open={terbuka} onOpenChange={setTerbuka}>
               <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="-ml-2">
                     <ChevronDown className={terbuka ? "rotate-180 transition-transform" : "transition-transform"} /> Peserta ({ruang.terisi})
                  </Button>
               </CollapsibleTrigger>
               <CollapsibleContent className="pt-2">
                  {terbuka && <PesertaRuangTabel idJadwal={idJadwal} ruang={ruang} semuaRuang={semuaRuang} />}
               </CollapsibleContent>
            </Collapsible>
         </ItemFooter>
      </Item>
   );
}

/** Ruang & peserta satu jadwal seleksi: ruang dan urutan pengisiannya, pembagian otomatis, pindah/keluarkan, daftar hadir. */
export default function Index() {
   const { id = "" } = useParams();
   const { content, isLoading, error, refetch } = useGetQueryDetail<DataRuang>({ endpoint, id: id ? `${id}/ruang` : undefined });
   const { optionsRuangKuliah, isLoading: isLoadingOptions } = useFormOptions();
   const [ruangBaru, setRuangBaru] = useState("");
   const [sibuk, setSibuk] = useState<"tambah" | "bagi" | "urut" | "hapus" | null>(null);

   const ruang = useMemo(() => content?.ruang ?? [], [content?.ruang]);
   const opsiTambah = useMemo(() => {
      const dipakai = new Set(ruang.map((item) => String(item.id_ruang_kuliah)));
      return optionsRuangKuliah.filter((item) => !dipakai.has(item.value));
   }, [optionsRuangKuliah, ruang]);

   const jalankan = async (jenis: NonNullable<typeof sibuk>, aksi: () => Promise<{ message?: string }>, cadangan: string) => {
      setSibuk(jenis);
      try {
         const hasil = await aksi();
         toast.success(hasil.message ?? "Perubahan disimpan.");
         return true;
      } catch (err) {
         toast.error(pesanGagal(err, cadangan));
         return false;
      } finally {
         setSibuk(null);
         await muatUlangJadwal(id);
      }
   };

   const tambah = async () => {
      if (!ruangBaru) return;
      const ok = await jalankan("tambah", () => kirim(ruangEndpoint(id), "POST", { id_ruang_kuliah: Number(ruangBaru) }), "Ruang gagal ditambahkan.");
      if (ok) setRuangBaru("");
   };

   const geser = (dari: number, ke: number) => {
      const urutan = ruang.map((item) => item.id);
      [urutan[dari], urutan[ke]] = [urutan[ke], urutan[dari]];
      void jalankan("urut", () => kirim(`${ruangEndpoint(id)}/urutan`, "PUT", { urutan }), "Urutan ruang gagal disimpan.");
   };

   const hapus = (item: RuangJadwal) =>
      void jalankan("hapus", () => kirim(`${ruangEndpoint(id)}/${item.id}`, "DELETE"), "Ruang gagal dihapus.");

   const bagi = () => void jalankan("bagi", () => kirim(`${endpoint}/${id}/bagi-peserta`, "POST"), "Pembagian peserta gagal.");

   if (!isLoading && (error || !content?.jadwal)) {
      return (
         <PageTransition>
            <Empty className="w-full border">
               <EmptyHeader>
                  <EmptyMedia variant="icon">
                     <TriangleAlert className="text-destructive" />
                  </EmptyMedia>
                  <EmptyTitle>{error ? "Gagal memuat data" : "Jadwal tidak ditemukan"}</EmptyTitle>
                  <EmptyDescription>
                     {error ? "Terjadi kesalahan saat mengambil ruang jadwal seleksi." : "Jadwal seleksi ini tidak tersedia atau sudah dihapus."}
                  </EmptyDescription>
               </EmptyHeader>
               <EmptyContent>
                  <div className="flex flex-wrap justify-center gap-2">
                     {error ? (
                        <Button onClick={() => void refetch()}>
                           <RotateCw /> Coba lagi
                        </Button>
                     ) : null}
                     <Button asChild variant="outline">
                        <Link to={endpoint}>
                           <ArrowLeft /> Kembali ke daftar
                        </Link>
                     </Button>
                  </div>
               </EmptyContent>
            </Empty>
         </PageTransition>
      );
   }

   const jadwal = content?.jadwal;

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="pengaturan_jadwal_seleksi_ruang">
            <CardDetail
               title="Ruang & Peserta"
               endpoint={endpoint}
               cardAction={
                  <Button onClick={bagi} disabled={sibuk !== null || ruang.length === 0}>
                     {sibuk === "bagi" ? <Spinner /> : <Shuffle />} Bagi peserta
                  </Button>
               }
            >
               <FieldSet>
                  <FieldLegend>Jadwal</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Periode" value={jadwal?.periode} />
                           <DetailItem label="Tahapan" value={jadwal?.tahapan} />
                           <DetailItem label="Jenis Program" value={jadwal?.jenis_program} />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Tanggal" value={jadwal?.tanggal} />
                           <DetailItem label="Jam" value={jadwal?.jam} />
                           <DetailItem
                              label="Belum dapat ruang"
                              value={
                                 <Badge variant={content?.belum_dapat_ruang ? "destructive" : "outline"} className="tabular-nums">
                                    {content?.belum_dapat_ruang ?? 0} peserta
                                 </Badge>
                              }
                           />
                        </DetailList>
                     </div>
                  </FieldGroup>
                  {jadwal?.menggunakan_ruangan === "TIDAK" && (
                     <FieldDescription>Jenis seleksi ini tidak memakai ruang; kartu peserta tidak menunggu pembagian ruang.</FieldDescription>
                  )}
               </FieldSet>

               <FieldSeparator className="my-6" />

               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Ruang</FieldLegend>
                     <FieldDescription>
                        "Bagi peserta" mengisi ruang dari atas ke bawah sesuai kapasitas, urut nomor ujian. Peserta yang sudah punya ruang tidak
                        dipindah.
                     </FieldDescription>
                  </div>
                  <div className="row items-end gap-y-2">
                     <Combobox
                        col="8"
                        label="Tambah ruang"
                        placeholder={isLoadingOptions ? "Memuat ruang..." : "Pilih ruang kuliah"}
                        options={opsiTambah}
                        value={ruangBaru}
                        onChange={setRuangBaru}
                     />
                     <div className="col-12 col-md-4">
                        <Button className="w-full sm:w-auto" disabled={!ruangBaru || sibuk !== null} onClick={() => void tambah()}>
                           {sibuk === "tambah" ? <Spinner /> : <Plus />} Tambah
                        </Button>
                     </div>
                  </div>
                  {ruang.length === 0 ? (
                     <Empty className="border border-dashed">
                        <EmptyHeader>
                           <EmptyMedia variant="icon">
                              <DoorOpen />
                           </EmptyMedia>
                           <EmptyTitle>Belum ada ruang</EmptyTitle>
                           <EmptyDescription>Tambahkan ruang ujian sebelum membagi peserta.</EmptyDescription>
                        </EmptyHeader>
                     </Empty>
                  ) : (
                     <ItemGroup className="gap-3">
                        {ruang.map((item, index) => (
                           <BarisRuang
                              key={item.id}
                              idJadwal={id}
                              ruang={item}
                              semuaRuang={ruang}
                              index={index}
                              sibuk={sibuk !== null}
                              onGeser={geser}
                              onHapus={hapus}
                           />
                        ))}
                     </ItemGroup>
                  )}
               </FieldSet>
            </CardDetail>
         </Skeleton>
      </PageTransition>
   );
}
