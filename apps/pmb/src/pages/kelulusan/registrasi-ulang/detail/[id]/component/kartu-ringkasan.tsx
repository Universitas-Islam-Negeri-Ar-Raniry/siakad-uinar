import { UserRound } from "lucide-react";
import { useGambarFoto } from "@/pages/pendaftar/detail/[id]/component/use-gambar-foto";
import { labelPeriode } from "@/pages/pengaturan/syarat-seleksi/utils";
import { BadgeFase, BadgeNonaktif, BadgeStatus } from "../../../component/badge-daftar-ulang";
import type { RegistrasiUlangDetail } from "../../../utils";

function Info({ label, children }: Readonly<{ label: string; children: React.ReactNode }>) {
   return (
      <div className="min-w-0">
         <dt className="text-xs text-muted-foreground">{label}</dt>
         <dd className="text-sm break-words">{children}</dd>
      </div>
   );
}

/** Identitas pendaftar dan posisi daftar ulangnya saat ini. */
export default function KartuRingkasan({ detail }: Readonly<{ detail: RegistrasiUlangDetail }>) {
   const gambar = useGambarFoto(detail.id, detail.foto_diperbarui);
   const prodi = detail.prodi_diterima;

   return (
      <section className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-start">
         <div className="flex aspect-3/4 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
            {gambar.url ? (
               <img src={gambar.url} alt={`Pas foto ${detail.nama_mahasiswa}`} className="size-full object-cover" />
            ) : (
               <UserRound className="size-8 text-muted-foreground" aria-label="Pas foto tidak tersedia" />
            )}
         </div>
         <div className="min-w-0 flex-1 space-y-3">
            <div>
               <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold">{detail.nama_mahasiswa}</h2>
                  <BadgeStatus row={detail} />
                  {detail.aktif ? null : <BadgeNonaktif />}
               </div>
               <p className="font-mono text-sm text-muted-foreground tabular-nums">{detail.kode_pendaftar}</p>
            </div>
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
               <Info label="Program studi diterima">{prodi ? `${prodi.jenjang} ${prodi.nama}` : "-"}</Info>
               <Info label="Jenis program">{detail.jenis_program?.nama ?? "-"}</Info>
               <Info label="Periode">{labelPeriode({ id: "-", ...detail.periode_pendaftaran })}</Info>
               <Info label="Daftar ulang">
                  <BadgeFase row={detail} />
               </Info>
            </dl>
         </div>
      </section>
   );
}
