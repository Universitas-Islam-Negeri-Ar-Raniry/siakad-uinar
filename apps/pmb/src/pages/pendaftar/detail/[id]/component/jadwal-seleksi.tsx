import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { ListChecks } from "lucide-react";
import { RuangJadwal } from "../../../../pengaturan/periode-pendaftaran/detail/[id]/component/jadwal-seleksi";
import { formatJadwal } from "../../../../pengaturan/seleksi-pendaftaran/component/format-jadwal";
import { endpoint as seleksiEndpoint, type SeleksiRow } from "../../../../pengaturan/seleksi-pendaftaran/utils";
import type { PendaftarDetail } from "../../../utils";

const columns = defineColumns<SeleksiRow>()([
   {
      id: "urutan",
      header: "urutan",
      cell: ({ row }) => (
         <Badge variant="secondary" className="tabular-nums">
            Ke-{Number(row.original.seleksi_pendaftaran?.urutan ?? 0)}
         </Badge>
      ),
      meta: { className: "w-24 text-center" },
   },
   {
      id: "jenis_seleksi",
      header: "jenis seleksi",
      cell: ({ row }) => <span className="font-medium">{row.original.seleksi_pendaftaran?.jenis_seleksi?.nama ?? "-"}</span>,
      meta: { className: "whitespace-normal" },
   },
   {
      id: "jadwal",
      header: "jadwal",
      cell: ({ row }) => formatJadwal(row.original),
   },
   {
      id: "ruang",
      header: "ruang",
      cell: ({ row }) => <RuangJadwal row={row.original} />,
      meta: { className: "whitespace-normal" },
   },
   {
      id: "persentase",
      header: "bobot",
      cell: ({ row }) => <span className="tabular-nums">{formatNumber(row.original.seleksi_pendaftaran?.persentase ?? 0)}%</span>,
      meta: { className: "w-24 text-right" },
   },
]);

/** Jadwal seleksi untuk jenis program pendaftar; diatur di tab Jadwal Seleksi pada detail periode pendaftaran. */
export default function JadwalSeleksi({ content }: { content?: PendaftarDetail }) {
   const idPeriode = content?.id_periode_pendaftaran ?? "";
   const idJenisProgram = content?.id_jenis_program_periode_pendaftaran ?? "";
   const { results, total, isLoading } = useGetQuery<SeleksiRow>({
      endpoint: seleksiEndpoint,
      params: {
         id_periode_pendaftaran: idPeriode,
         id_jenis_program_periode_pendaftaran: idJenisProgram,
         limit: "100",
         page: "0",
      },
      usePagination: false,
      enabled: idPeriode !== "" && idJenisProgram !== "",
   });

   return (
      <FieldSet>
         <div className="space-y-1">
            <FieldLegend>Jadwal Seleksi</FieldLegend>
            <FieldDescription>Jadwal tahapan seleksi untuk jenis program pendaftar ini, beserta ruang dan bobotnya.</FieldDescription>
         </div>
         <Skeleton loading={isLoading} name="pendaftar_detail_jadwal_seleksi">
            {total === 0 ? (
               <Empty className="border border-dashed">
                  <EmptyHeader>
                     <EmptyMedia variant="icon">
                        <ListChecks />
                     </EmptyMedia>
                     <EmptyTitle>Belum ada jadwal seleksi</EmptyTitle>
                     <EmptyDescription>Jadwal ditambahkan dari tab Jadwal Seleksi di detail periode pendaftaran.</EmptyDescription>
                  </EmptyHeader>
               </Empty>
            ) : (
               <div className="overflow-x-auto">
                  <DataTable columns={columns} data={results} total={total} usePagination={false} getRowId={(row) => row.id} />
               </div>
            )}
         </Skeleton>
      </FieldSet>
   );
}
