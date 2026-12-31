import CardTable from "@/components/card-table";
import { StatusKrsBadge } from "@/components/status-krs-badge";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { defineColumns } from "@/lib/define-columns";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { TriangleAlert, X } from "lucide-react";
import { lazy, useState } from "react";
import SetujuiKrs from "./component/setujui-krs";
import { defaultParams, endpoint, type HasilSetujui, type Params, type RingkasanKrs } from "./utils";

const Filter = lazy(() => import("./component/filter"));

const columns = defineColumns<RingkasanKrs>()([
   {
      id: "pilih",
      meta: { className: "text-center w-10" },
      header: ({ table }) => {
         const menunggu = table.getRowModel().rows.filter((row) => row.original.status === "PENGAJUAN");

         return (
            <Checkbox
               className="mx-auto"
               aria-label="Pilih semua KRS yang menunggu di halaman ini"
               disabled={menunggu.length === 0}
               checked={menunggu.length > 0 && menunggu.every((row) => row.getIsSelected())}
               onCheckedChange={(checked) =>
                  table.setRowSelection((prev) => ({ ...prev, ...Object.fromEntries(menunggu.map((row) => [row.id, checked === true])) }))
               }
            />
         );
      },
      cell: ({ row }) =>
         row.original.status === "PENGAJUAN" ? (
            <Checkbox
               className="mx-auto"
               aria-label={`Pilih KRS ${row.original.nim}`}
               checked={row.getIsSelected()}
               onCheckedChange={(checked) => row.toggleSelected(checked === true)}
            />
         ) : null,
   },
   {
      header: "aksi",
      meta: { className: "text-center w-10" },
      cell: ({ row }) => <DataTableAction url={endpoint} id={row.original.id} useEdit={false} useDelete={false} />,
   },
   {
      header: "nim",
      accessorKey: "nim",
   },
   {
      header: "nama mahasiswa",
      accessorKey: "nama_mahasiswa",
   },
   {
      header: "program studi",
      cell: ({ row }) => joinNullable(row.original.jenjang_prodi, row.original.nama_prodi),
   },
   {
      header: "angkatan",
      accessorKey: "angkatan",
      meta: { className: "text-center" },
   },
   {
      header: "kelas",
      accessorKey: "jumlah_kelas",
      meta: { className: "text-center" },
   },
   {
      header: "sks / batas",
      meta: { className: "text-center" },
      cell: ({ row }) => `${row.original.total_sks} / ${row.original.batas_sks}`,
   },
   {
      header: "tgl. diajukan",
      cell: ({ row }) => (row.original.status === "PENGAJUAN" ? formatTanggalID(row.original.update_at ?? undefined, "dd MMM yyyy, HH:mm") : "-"),
   },
   {
      header: "status",
      cell: ({ row }) => {
         const { status, alasan } = row.original;

         return (
            <div className="space-y-1">
               <StatusKrsBadge status={status} />
               {status === "PENGAJUAN" && alasan && (
                  <p className="flex items-start gap-1 text-xs text-amber-700">
                     <TriangleAlert className="mt-0.5 size-3 shrink-0" /> {alasan}
                  </p>
               )}
            </div>
         );
      },
   },
]);

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);
   const [dipilih, setDipilih] = useState<string[]>([]);
   const [dilewati, setDilewati] = useState<HasilSetujui["data"]["dilewati"]>([]);
   const [versiPilihan, setVersiPilihan] = useState(0);

   // Pilihan disimpan di dalam tabel; versi baru mengosongkannya agar KRS yang tidak lagi terlihat tidak ikut disetujui.
   const kosongkanPilihan = () => {
      setDipilih([]);
      setVersiPilihan((prev) => prev + 1);
   };

   const ubahParams: typeof setParams = (value) => {
      setParams(value);
      kosongkanPilihan();
   };

   const handleSearch = () => {
      ubahParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         key={versiPilihan}
         title="Persetujuan KRS"
         endpoint={endpoint}
         columns={columns}
         params={params}
         enableRowSelection
         getRowId={(row) => row.id}
         onSelectionChange={setDipilih}
         searchNode={
            <>
               <BoneSuspense name="perkuliahan_administrasi_evaluasi_mahasiswa_filter">
                  <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={ubahParams} />
               </BoneSuspense>
               {dilewati.length > 0 && (
                  <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                     <div className="min-w-0 flex-1 space-y-1">
                        <p className="font-medium">{dilewati.length} KRS dilewati</p>
                        <ul className="max-h-40 list-disc space-y-1 overflow-y-auto pl-5">
                           {dilewati.map((item) => (
                              <li key={item.id}>
                                 {joinNullable(item.nim, item.nama_mahasiswa)}: {item.alasan}
                              </li>
                           ))}
                        </ul>
                     </div>
                     <Button size="icon-sm" variant="ghost" aria-label="Tutup" onClick={() => setDilewati([])}>
                        <X />
                     </Button>
                  </div>
               )}
            </>
         }
         cardAction={
            <SetujuiKrs
               id_krs={dipilih}
               label={dipilih.length > 0 ? `Setujui (${dipilih.length})` : "Setujui"}
               onSelesai={(hasil) => {
                  setDilewati(hasil.dilewati);
                  kosongkanPilihan();
               }}
            />
         }
      />
   );
}
