import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { Item, ItemActions, ItemContent, ItemDescription, ItemFooter, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { queryClient } from "@/hooks/queryClient";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { usePutMutation } from "@/hooks/use-put-mutation";
import { iya_tidak } from "@/lib/types/iya_tidak";
import keycloak from "@/middleware/keycloak";
import { Skeleton } from "boneyard-js/react";
import { ChevronDown, CircleAlert, CircleCheck, CircleDashed, CircleX, Clock, ExternalLink, Eye, FileText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { endpoint, type PendaftarDetail } from "../../../utils";
import DialogTidakValid from "./dialog-tidak-valid";

type StatusVerifikasi = "MENUNGGU" | "VALID" | "TIDAK_VALID";

type RiwayatVerifikasi = {
   id: string;
   status: StatusVerifikasi;
   catatan: string | null;
   nama_berkas: string | null;
   link_view: string | null;
   user_modified: string | null;
   create_at: string;
};

export type BerkasSyarat = {
   id: string;
   wajib: "IYA" | "TIDAK";
   status_tampil: StatusVerifikasi | "BELUM_DIUNGGAH" | null;
   syarat_seleksi: { kode: string; nama: string; tipe_syarat: "upload_berkas" | "link"; link_file_template: string | null };
   berkas: {
      id: string;
      nama_berkas: string | null;
      mime_type: string | null;
      link: string | null;
      /** Juga penanda versi berkas yang dikirim balik saat verifikasi. */
      diperbarui: string | null;
      status_verifikasi: StatusVerifikasi;
      catatan_verifikasi: string | null;
      diverifikasi_oleh: string | null;
      diverifikasi_pada: string | null;
      riwayat: RiwayatVerifikasi[];
   } | null;
};

type BodyVerifikasi = { status: StatusVerifikasi; catatan: string | null; id_berkas: string; diperbarui: string | null };

type GagalApi = { message?: string; errors?: Record<string, string> };

const STATUS: Record<StatusVerifikasi | "BELUM_DIUNGGAH", { label: string; variant: "default" | "destructive" | "outline" }> = {
   VALID: { label: "Valid", variant: "default" },
   TIDAK_VALID: { label: "Tidak valid", variant: "destructive" },
   MENUNGGU: { label: "Menunggu verifikasi", variant: "outline" },
   BELUM_DIUNGGAH: { label: "Belum diunggah", variant: "outline" },
};

const IKON_STATUS = {
   VALID: <CircleCheck className="text-primary" />,
   TIDAK_VALID: <CircleX className="text-destructive" />,
   MENUNGGU: <Clock className="text-muted-foreground" />,
   BELUM_DIUNGGAH: <CircleAlert className="text-destructive" />,
};

const formatWaktu = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

/** Ambil berkas dengan token Keycloak lalu buka di tab baru; berkas tidak punya tautan publik. */
async function bukaBerkas(idPendaftar: string, idSyarat: string) {
   const tab = window.open("", "_blank");
   try {
      // Tanpa refresh token (mode bypass auth, Keycloak tidak di-init) updateToken melempar error.
      if (keycloak.refreshToken) await keycloak.updateToken(30);
      const res = await fetch(`${import.meta.env.VITE_API_ENDPOINT}${endpoint}/berkas/${idPendaftar}/${idSyarat}/unduh`, {
         headers: keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {},
      });
      if (!res.ok) throw new Error(res.status === 404 ? "Berkas tidak ditemukan." : `Berkas gagal dibuka (${res.status}).`);
      const url = URL.createObjectURL(await res.blob());
      if (tab) tab.location.href = url;
      else window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
   } catch (error) {
      tab?.close();
      throw error;
   }
}

function RiwayatBerkas({ riwayat }: { riwayat: RiwayatVerifikasi[] }) {
   return (
      <Collapsible className="w-full">
         <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="group -ml-2 h-7 text-muted-foreground">
               <ChevronDown className="transition-transform group-data-[state=open]:rotate-180" /> Riwayat ({riwayat.length})
            </Button>
         </CollapsibleTrigger>
         <CollapsibleContent>
            <ol className="mt-1 space-y-2 border-l pl-3">
               {riwayat.map((r) => (
                  <li key={r.id} className="text-sm">
                     <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={STATUS[r.status].variant}>{STATUS[r.status].label}</Badge>
                        <span className="text-muted-foreground">
                           {r.user_modified ?? "-"} · {formatWaktu.format(new Date(r.create_at))}
                        </span>
                     </div>
                     {r.catatan && <p className="mt-1">{r.catatan}</p>}
                     {(r.nama_berkas || r.link_view) && (
                        <p className="mt-0.5 text-xs text-muted-foreground">Berkas dinilai: {r.nama_berkas ?? r.link_view}</p>
                     )}
                  </li>
               ))}
            </ol>
         </CollapsibleContent>
      </Collapsible>
   );
}

function BarisBerkas({ idPendaftar, syarat, final }: { idPendaftar: string; syarat: BerkasSyarat; final: boolean }) {
   const [membuka, setMembuka] = useState(false);
   const [dialogTerbuka, setDialogTerbuka] = useState(false);
   const { syarat_seleksi: s, berkas, status_tampil } = syarat;
   const verifikasi = usePutMutation<BodyVerifikasi>(`${endpoint}/berkas/${idPendaftar}/${syarat.id}/verifikasi`);

   const muatUlang = () =>
      Promise.all([
         queryClient.invalidateQueries({ queryKey: [`${endpoint}/berkas/${idPendaftar}`] }),
         queryClient.invalidateQueries({ queryKey: [endpoint] }),
      ]);

   const kirim = (status: StatusVerifikasi, catatan: string | null = null) => {
      if (!berkas) return;
      verifikasi.mutate(
         { status, catatan, id_berkas: berkas.id, diperbarui: berkas.diperbarui },
         {
            onSuccess: () => {
               toast.success(status === "VALID" ? "Berkas ditandai valid." : "Berkas ditandai tidak valid.");
               setDialogTerbuka(false);
               void muatUlang();
            },
            onError: (error) => {
               const gagal = error as GagalApi;
               toast.error(Object.values(gagal.errors ?? {})[0] ?? gagal.message ?? "Verifikasi gagal disimpan.");
               // Berkas mungkin sudah diganti pendaftar: muat data terbaru.
               void muatUlang();
            },
         },
      );
   };

   const lihat = async () => {
      setMembuka(true);
      try {
         await bukaBerkas(idPendaftar, syarat.id);
      } catch (error) {
         toast.error(error instanceof Error ? error.message : "Berkas gagal dibuka.");
      } finally {
         setMembuka(false);
      }
   };

   return (
      <Item variant="outline">
         <ItemMedia variant="icon">
            {status_tampil ? IKON_STATUS[status_tampil] : <CircleDashed className="text-muted-foreground" />}
         </ItemMedia>
         <ItemContent>
            <ItemTitle>
               {s.nama}
               <Badge variant={syarat.wajib === "IYA" ? "secondary" : "outline"}>{syarat.wajib === "IYA" ? "Wajib" : "Opsional"}</Badge>
               {status_tampil && <Badge variant={STATUS[status_tampil].variant}>{STATUS[status_tampil].label}</Badge>}
            </ItemTitle>
            <ItemDescription>
               {berkas
                  ? `${berkas.link ?? berkas.nama_berkas ?? "Berkas terunggah"}${berkas.diperbarui ? ` · ${formatWaktu.format(new Date(berkas.diperbarui))}` : ""}`
                  : "Belum diunggah"}
            </ItemDescription>
            {berkas?.catatan_verifikasi && <p className="text-sm">Catatan: {berkas.catatan_verifikasi}</p>}
            {berkas?.diverifikasi_oleh && berkas.diverifikasi_pada && (
               <p className="text-xs text-muted-foreground">
                  Diverifikasi oleh {berkas.diverifikasi_oleh} · {formatWaktu.format(new Date(berkas.diverifikasi_pada))}
               </p>
            )}
         </ItemContent>
         {berkas && (
            <ItemActions className="flex-wrap">
               {berkas.link ? (
                  <Button variant="outline" size="sm" asChild>
                     <a href={berkas.link} target="_blank" rel="noopener noreferrer">
                        <ExternalLink /> Buka tautan
                     </a>
                  </Button>
               ) : (
                  <Button variant="outline" size="sm" disabled={membuka} onClick={lihat}>
                     {membuka ? <Spinner /> : <Eye />} Lihat
                  </Button>
               )}
               <Tooltip>
                  <TooltipTrigger asChild>
                     {/* span agar tooltip tetap muncul saat tombol nonaktif */}
                     <span className="inline-flex gap-2">
                        <Button
                           size="sm"
                           disabled={!final || verifikasi.isPending || berkas.status_verifikasi === "VALID"}
                           onClick={() => kirim("VALID")}
                        >
                           {verifikasi.isPending && !dialogTerbuka ? <Spinner /> : <CircleCheck />} Valid
                        </Button>
                        <Button
                           size="sm"
                           variant="destructive"
                           disabled={!final || verifikasi.isPending}
                           onClick={() => setDialogTerbuka(true)}
                        >
                           <CircleX /> Tidak valid
                        </Button>
                     </span>
                  </TooltipTrigger>
                  {!final && <TooltipContent>Pendaftar belum finalisasi data.</TooltipContent>}
               </Tooltip>
            </ItemActions>
         )}
         {berkas && berkas.riwayat.length > 0 && (
            <ItemFooter>
               <RiwayatBerkas riwayat={berkas.riwayat} />
            </ItemFooter>
         )}
         {berkas && (
            <DialogTidakValid
               open={dialogTerbuka}
               onOpenChange={setDialogTerbuka}
               namaBerkas={s.nama}
               isPending={verifikasi.isPending}
               onSubmit={(catatan) => kirim("TIDAK_VALID", catatan)}
            />
         )}
      </Item>
   );
}

/** Berkas syarat administrasi yang diunggah pendaftar lewat portal PMB, beserta verifikasinya. */
export default function Berkas({ content }: { content?: Pick<PendaftarDetail, "id" | "finalisasi_data"> }) {
   const idPendaftar = content?.id ?? "";
   const { content: data, isLoading } = useGetQueryDetail<{ berkas: BerkasSyarat[] }>({ endpoint: `${endpoint}/berkas`, id: idPendaftar });
   const daftar = data?.berkas ?? [];
   const wajib = daftar.filter((d) => d.wajib === "IYA");
   const terisi = wajib.filter((d) => d.berkas).length;
   const final = content?.finalisasi_data === iya_tidak.IYA;

   return (
      <Skeleton loading={isLoading} name="pendaftar_detail_berkas">
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Berkas Administrasi</FieldLegend>
               <FieldDescription>
                  Periksa setiap berkas lalu tandai valid atau tidak valid. Berkas tidak valid bisa diperbaiki pendaftar sampai batas
                  perbaikan periode.
                  {wajib.length > 0 && ` Berkas wajib terunggah ${terisi} dari ${wajib.length}.`}
                  {!final && " Verifikasi bisa dilakukan setelah pendaftar memfinalisasi data."}
               </FieldDescription>
            </div>
            {daftar.length > 0 ? (
               <ItemGroup className="gap-2">
                  {daftar.map((d) => (
                     <BarisBerkas key={d.id} idPendaftar={idPendaftar} syarat={d} final={final} />
                  ))}
               </ItemGroup>
            ) : (
               <p className="rounded-md border border-dashed px-4 py-3 text-sm text-muted-foreground">
                  <FileText className="mr-2 inline size-4 align-text-bottom" />
                  Periode pendaftaran ini tidak punya syarat berkas administrasi.
               </p>
            )}
         </FieldSet>
      </Skeleton>
   );
}
