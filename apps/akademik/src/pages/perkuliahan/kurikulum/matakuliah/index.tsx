import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import Select from "@/components/forms/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";
import { Skeleton } from "boneyard-js/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

type MatakuliahWithCount = Matakuliah & {
   _count: {
      matakuliah_rps: number;
      pemetaan_cpl_mk: number;
      matakuliah_cpmk: number;
   };
};

const endpoint = "/perkuliahan/kurikulum/matakuliah";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<MatakuliahWithCount>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<MatakuliahWithCount, unknown>) => {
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
         accessorKey: "kode",
         header: "kode",
      },
      {
         accessorKey: "nama",
         header: "nama mata kuliah",
      },
      {
         accessorKey: "sks",
         header: "sks",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "jenis mk",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(original.mapping_jenis_matakuliah?.nama, original.mapping_jenis_matakuliah?.jenis_matakuliah?.nama);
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
         header: "status pengisian",
         meta: {
            className: "text-center",
         },
         columns: [
            {
               header: "rps",
               meta: {
                  className: "text-center",
               },
               cell: ({ row }) => {
                  const { original } = row;
                  return (
                     <Badge variant={`${original._count.matakuliah_rps > 0 ? "default" : "destructive"}`}>
                        {original._count.matakuliah_rps > 0 ? "Sudah Terisi" : "Belum Terisi"}
                     </Badge>
                  );
               },
            },
            {
               header: "cpl",
               meta: {
                  className: "text-center",
               },
               cell: ({ row }) => {
                  const { original } = row;
                  return (
                     <Badge variant={`${original._count.pemetaan_cpl_mk > 0 ? "default" : "destructive"}`}>
                        {original._count.pemetaan_cpl_mk > 0 ? "Sudah Terisi" : "Belum Terisi"}
                     </Badge>
                  );
               },
            },
            {
               header: "cpmk",
               meta: {
                  className: "text-center",
               },
               cell: ({ row }) => {
                  const { original } = row;
                  return (
                     <Badge variant={`${original._count.matakuliah_cpmk > 0 ? "default" : "destructive"}`}>
                        {original._count.matakuliah_cpmk > 0 ? "Sudah Terisi" : "Belum Terisi"}
                     </Badge>
                  );
               },
            },
         ],
      },
   ]);

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<{ id_tahun_kurikulum?: string; search?: string; id_program_studi?: string }>({});

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      tahun_kurikulum: TahunKurikulum[];
      program_studi: ProgramStudi[];
   }>({
      endpoint,
      id: "options",
   });

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   const optionsTahunKurikulum = useSelectOptions(contentOptions.tahun_kurikulum, "id", "tahun");
   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
      })),
      "value",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptions} name="data_table">
         <CardTable
            title="Mata Kuliah"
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
                  <div className="col-12 col-md-2">
                     <Select
                        placeholder="Kurikulum"
                        options={optionsTahunKurikulum}
                        onChange={(value) => setParams((prev) => ({ ...prev, id_tahun_kurikulum: value }))}
                        value={params?.id_tahun_kurikulum ?? ""}
                     />
                  </div>
                  <div className="col-12 col-md-3">
                     <Select
                        placeholder="Program Studi"
                        options={optionsProgramStudi}
                        onChange={(value) => setParams((prev) => ({ ...prev, id_program_studi: value }))}
                        value={params?.id_program_studi ?? ""}
                     />
                  </div>
               </div>
            }
         />
      </Skeleton>
   );
}
