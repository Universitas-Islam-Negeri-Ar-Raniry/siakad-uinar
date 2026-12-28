import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { formatTanggalID } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";
import { lazy, useCallback, useEffect, useMemo, useRef } from "react";
import { useParams } from "react-router-dom";
import { jadwalSeleksiPendaftaranEndpoint, toJam, type JadwalSeleksiPendaftaranRow } from "../../../utils";
import { KodeNama, RingkasanPeriode, Section, type TabProps } from "./shared";
import { jadwalSeleksiRefetchQuery, useJadwalSeleksi } from "./use-jadwal-seleksi";
import type { JadwalSeleksiFormProps } from "./use-jadwal-seleksi-form";

const JadwalSeleksiFormTambah = lazy(() => import("./jadwal-seleksi-form-tambah"));
const JadwalSeleksiFormUbah = lazy(() => import("./jadwal-seleksi-form-ubah"));

/** State form dikelola halaman detail karena tombol Tambah/Batal/Simpan ada di header kartu. */
export type JadwalSeleksiTabProps = TabProps &
   Pick<JadwalSeleksiFormProps, "onPendingChange"> & {
      openForms: boolean;
      /** Id jadwal yang diubah; kosong berarti tambah data. */
      detailID: string;
      onEdit: (id: string) => void;
      onCloseForms: () => void;
   };

/** Tanggal (satu atau rentang) beserta jam pelaksanaan. */
export function WaktuJadwal({ row }: { row: Pick<JadwalSeleksiPendaftaranRow, "tanggal_mulai" | "tanggal_selesai" | "jam_mulai" | "jam_selesai"> }) {
   const mulai = formatTanggalID(row.tanggal_mulai, "d MMM yyyy");
   const selesai = formatTanggalID(row.tanggal_selesai, "d MMM yyyy");

   return (
      <div className="min-w-0">
         <div className="font-medium">{mulai === selesai ? mulai : `${mulai} – ${selesai}`}</div>
         <div className="text-xs text-muted-foreground tabular-nums">
            {toJam(row.jam_mulai)} – {toJam(row.jam_selesai)}
         </div>
      </div>
   );
}

/** Ruang jadwal (diatur di halaman Ruang & Peserta); jenis seleksi yang tidak memakai ruang ditandai. */
export function RuangJadwal({ row }: { row: Pick<JadwalSeleksiPendaftaranRow, "ruang" | "seleksi_pendaftaran"> }) {
   if (row.seleksi_pendaftaran?.jenis_seleksi?.menggunakan_ruangan === iya_tidak.TIDAK) {
      return <span className="text-muted-foreground">Tidak memakai ruang</span>;
   }
   if (!row.ruang) return <span className="text-muted-foreground">Belum diatur</span>;
   return <span>{row.ruang}</span>;
}

export default function JadwalSeleksi({ content, openForms, detailID, onEdit, onCloseForms, onPendingChange }: JadwalSeleksiTabProps) {
   const { id = "" } = useParams();

   const { results, total, isLoading } = useJadwalSeleksi(id);

   const { mutate } = useDeleteMutation({
      url: jadwalSeleksiPendaftaranEndpoint,
      refetchQuery: jadwalSeleksiRefetchQuery,
   });

   // `mutate` berganti referensi tiap render; dibungkus agar kolom tidak dibuat ulang.
   const mutateRef = useRef(mutate);
   useEffect(() => {
      mutateRef.current = mutate;
   });
   const onDelete = useCallback((rowId: string) => mutateRef.current(rowId), []);

   const columns = useMemo(
      () =>
         defineColumns<JadwalSeleksiPendaftaranRow>()([
            {
               header: "aksi",
               accessorKey: "id",
               cell: ({ row }) => (
                  <DataTableAction
                     id={row.original.id}
                     onDelete={onDelete}
                     useDetail={false}
                     customEditButton={
                        <Button
                           className="h-6"
                           variant="outline"
                           onClick={() => onEdit(row.original.id)}
                           aria-label={`Ubah jadwal ${row.original.seleksi_pendaftaran?.jenis_seleksi?.nama ?? ""}`}
                        >
                           <Edit />
                        </Button>
                     }
                  />
               ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "seleksi",
               header: "tahapan seleksi",
               cell: ({ row }) => {
                  const seleksi = row.original.seleksi_pendaftaran;
                  return seleksi?.jenis_seleksi ? (
                     <KodeNama value={{ kode: `Urutan ${String(seleksi.urutan)}`, nama: seleksi.jenis_seleksi.nama }} />
                  ) : (
                     <span className="text-muted-foreground">-</span>
                  );
               },
               meta: { className: "whitespace-normal" },
            },
            {
               id: "jenis_program",
               header: "jenis program",
               cell: ({ row }) => <KodeNama value={row.original.jenis_program_periode_pendaftaran?.jenis_program ?? null} />,
               meta: { className: "whitespace-normal" },
            },
            {
               id: "waktu",
               header: "waktu",
               cell: ({ row }) => <WaktuJadwal row={row.original} />,
               meta: { className: "whitespace-normal" },
            },
            {
               id: "ruang",
               header: "ruang",
               cell: ({ row }) => <RuangJadwal row={row.original} />,
               meta: { className: "whitespace-normal" },
            },
         ]),
      [onDelete, onEdit],
   );

   if (openForms) {
      return (
         <div className="space-y-4">
            <RingkasanPeriode content={content} />
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_jadwal_seleksi_forms">
               {detailID ? (
                  <JadwalSeleksiFormUbah
                     idPeriodePendaftaran={id}
                     idJadwalSeleksi={detailID}
                     onSuccess={onCloseForms}
                     onPendingChange={onPendingChange}
                  />
               ) : (
                  <JadwalSeleksiFormTambah idPeriodePendaftaran={id} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
               )}
            </BoneSuspense>
         </div>
      );
   }

   return (
      <Section
         title="Jadwal Seleksi"
         description="Waktu dan ruang pelaksanaan tiap tahapan seleksi per jenis program. Pendaftar hanya melihat jadwal jenis programnya."
      >
         <RingkasanPeriode content={content} />
         <p className="text-sm text-muted-foreground">{isLoading ? "Memuat jadwal seleksi..." : `${total} jadwal seleksi.`}</p>
         <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_jadwal_seleksi_table">
            <div className="overflow-x-auto">
               <DataTable columns={columns} data={results} total={total} usePagination={false} getRowId={(row) => row.id} />
            </div>
         </Skeleton>
      </Section>
   );
}
