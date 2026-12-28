import { RefreshCwIcon } from "lucide-react";
import FormAlert from "@/components/auth/form-alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { formatTanggal, formatTarif } from "@/lib/domain/format";
import type { StatusTagihanFormulir, TagihanFormulir } from "@/lib/portal/types";
import { tampilanTagihanFormulir } from "@/lib/portal/pembayaran";
import { site } from "@/lib/content/site";

const STATUS: Record<StatusTagihanFormulir, { label: string; variant: "secondary" | "default" | "destructive" }> = {
   BELUM: { label: "Belum dibayar", variant: "secondary" },
   LUNAS: { label: "Lunas", variant: "default" },
   KEDALUWARSA: { label: "Kedaluwarsa", variant: "destructive" },
};

const fmtWaktu = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

export default function PembayaranFormulir({
   tagihan,
   memeriksa,
   terakhirDiperiksa,
   onPeriksa,
   onLanjut,
}: {
   tagihan: TagihanFormulir;
   memeriksa: boolean;
   terakhirDiperiksa: number;
   onPeriksa: () => void;
   onLanjut: () => void;
}) {
   const status = STATUS[tagihan.status];
   const lunas = tagihan.status === "LUNAS";
   const tampilan = tampilanTagihanFormulir(tagihan.status, tagihan.nomor_tagihan);

   return (
      <section className="space-y-4 rounded-2xl border p-4">
         <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-medium">Pembayaran formulir</h2>
            <Badge variant={status.variant}>{status.label}</Badge>
         </div>
         <dl className="grid gap-3 text-sm sm:grid-cols-3">
            <div>
               <dt className="text-muted-foreground">Nominal</dt>
               <dd className="text-lg font-semibold tabular-nums">{formatTarif(tagihan.nominal)}</dd>
            </div>
            <div>
               <dt className="text-muted-foreground">Batas bayar</dt>
               <dd>{formatTanggal(tagihan.batas_bayar)}</dd>
            </div>
            <div>
               <dt className="text-muted-foreground">Nomor tagihan</dt>
               <dd>{tampilan.nomorTagihan}</dd>
            </div>
         </dl>
         {lunas ? (
            <FormAlert tone="success" message="Pembayaran formulir sudah dikonfirmasi. Silakan lanjutkan mengisi berkas." />
         ) : (
            <div className="space-y-2 text-sm text-muted-foreground">
               <p className="font-medium text-foreground">Cara pembayaran:</p>
               <ol className="list-decimal space-y-1 pl-5">
                  <li>Simpan nomor tagihan dan nominal di atas sebelum meninggalkan halaman ini.</li>
                  <li>Bayar melalui kanal yang diarahkan panitia atau bank/virtual account yang tersedia untuk nomor tagihan.</li>
                  <li>Setelah transfer berhasil, gunakan tombol "Periksa status" untuk memuat pembaruan status terbaru.</li>
               </ol>
               {!tagihan.nomor_tagihan && (
                  <FormAlert message="Nomor tagihan belum tersedia. Tunggu pembaruan atau hubungi panitia PMB bila batas pembayaran mendekat." />
               )}
               <p>Status pembayaran dikonfirmasi oleh sistem atau panitia PMB.</p>
            </div>
         )}
         {tampilan.pesanBatas && (
            <div className="space-y-2">
               <FormAlert message={tampilan.pesanBatas} />
               <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer" className="inline-flex text-sm text-primary underline underline-offset-4">
                  Hubungi panitia melalui WhatsApp ({site.whatsapp.label})
               </a>
            </div>
         )}
         <p role="status" aria-live="polite" className="text-xs text-muted-foreground">
            Status terakhir diperiksa: {fmtWaktu.format(new Date(terakhirDiperiksa))}
         </p>
         <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={onPeriksa} disabled={memeriksa} aria-busy={memeriksa}>
               {memeriksa ? <Spinner /> : <RefreshCwIcon />}
               {memeriksa ? "Memeriksa status…" : "Periksa status"}
            </Button>
            {lunas && (
               <Button type="button" onClick={onLanjut}>
                  Lanjut ke berkas
               </Button>
            )}
         </div>
      </section>
   );
}
