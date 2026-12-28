import dayjs from "dayjs";
import "dayjs/locale/id";
import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import type { KelasKuliah } from "@/lib/types/kelas_kuliah";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import utc from "dayjs/plugin/utc";
import { endpoint } from "./utils";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useState } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { ProgramStudi } from "@/lib/types/program_studi";
import Combobox from "@/components/forms/combobox";
import type { Periode } from "@/lib/types/periode";
import { Skeleton } from "boneyard-js/react";

dayjs.extend(utc);

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KelasKuliah>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<KelasKuliah, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "tahun_kurikulum.tahun",
         header: "kurikulum",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "kode",
         accessorKey: "matakuliah.kode",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "mata kuliah",
         accessorKey: "matakuliah.nama",
      },
      {
         header: "sks",
         accessorKey: "matakuliah.sks",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "prodi pengampu",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(original.program_studi.tingkat_pend.jenjang, original.program_studi.nama);
         },
      },
      {
         header: "nama kelas",
         accessorKey: "nama",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "pengajar",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(original.kelas_kuliah_dosen_pengajar?.[0]?.nama_dosen_pengajar);
         },
      },
      {
         header: "jadwal mingguan",
         cell: ({ row }) => {
            const { original } = row;
            const jadwal = original.kelas_kuliah_jadwal?.[0] as
               | (KelasKuliahJadwal & { jam_mulai?: { waktu: string }; jam_selesai?: { waktu: string } })
               | undefined;
            const hari = jadwal ? dayjs(jadwal.tanggal).locale("id").format("dddd") : "-";
            const jam_mulai = jadwal ? dayjs.utc(jadwal.jam_mulai?.waktu).format("HH:mm") : null;
            const jam_selesai = jadwal ? dayjs.utc(jadwal.jam_selesai?.waktu).format("HH:mm") : null;

            let jam = null;
            if (jam_mulai && jam_selesai) {
               jam = `${jam_mulai} s.d ${jam_selesai}`;
            }

            return joinNullable(hari, jam);
         },
      },
      {
         header: "kapasitas",
         accessorKey: "kapasitas",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "peserta",
         meta: {
            className: "text-center",
         },
      },
   ]);

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<{ search?: string; id_program_studi?: string; id_periode?: string }>({});

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   const { isLoading, content } = useGetQueryDetail<{
      program_studi: ProgramStudi[];
      periode: Periode[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsProgramStudi = useSelectOptions(
      content.program_studi?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
      })),
      "value",
      "label",
   );
   const optionsPeriode = useSelectOptions(content.periode, "id_periode", "nama");

   return (
      <Skeleton loading={isLoading} name="perkuliahan_kelas_kelas_kuliah">
         <CardTable
            title="Kelas Kuliah"
            endpoint={endpoint}
            columns={columns}
            params={params}
            cardAction={
               <Button asChild>
                  <Link to={`${endpoint}/forms`}>
                     <Plus /> Tambah
                  </Link>
               </Button>
            }
            searchNode={
               <div className="row">
                  <div className="col-12 col-md-3">
                     <InputGroup>
                        <InputGroupInput placeholder="Pencarian..." value={search} onChange={(e) => setSearch(e.target.value)} />
                        <InputGroupAddon align="inline-end">
                           <InputGroupButton variant="secondary" onClick={handleSearch}>
                              Cari
                           </InputGroupButton>
                        </InputGroupAddon>
                     </InputGroup>
                  </div>
                  <div className="col-12 col-md-3">
                     <Combobox
                        placeholder="Program Studi"
                        options={optionsProgramStudi}
                        onChange={(value) => setParams((prev) => ({ ...prev, id_program_studi: value }))}
                        value={params?.id_program_studi ?? ""}
                     />
                  </div>
                  <div className="col-12 col-md-2">
                     <Combobox
                        placeholder="Periode"
                        options={optionsPeriode}
                        onChange={(value) => setParams((prev) => ({ ...prev, id_periode: value }))}
                        value={params?.id_periode ?? ""}
                     />
                  </div>
               </div>
            }
         />
      </Skeleton>
   );
}
