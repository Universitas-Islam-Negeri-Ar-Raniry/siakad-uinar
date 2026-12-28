import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { withForm } from "@/hooks/form";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { ManajemenCapaian } from "@/lib/types/manajemen_capaian";
import type { ManajemenCpl } from "@/lib/types/manajemen_cpl";
import type { MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";
import { initDefaultValue, type FormsValues } from "../../../../utils";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import type { IyaTidak } from "@/lib/types/iya_tidak";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "boneyard-js/react";

type PemetaanCPLMKCollection = NonNullable<FormsValues["pemetaan_cpl_mk"]>;

export const PemetaanCPLMKForms = withForm({
   defaultValues: initDefaultValue("pemetaan-cpl-mk") as FormsValues,
   props: {
      endpoint: "" as string,
      content: {} as ManajemenCapaian,
   },
   render: function Render({ form, endpoint, content }) {
      const { isLoading, content: contentDetail } = useGetQueryDetail<{
         matakuliah_kurikulum: MatakuliahKurikulum[];
         manajemen_cpl: ManajemenCpl[];
         pemetaan_cpl_mk: {
            id_manajemen_capaian: string;
            id_matakuliah: string;
            id_manajemen_cpl: string;
            id_tahun_kurikulum: string;
            is_digunakan: IyaTidak;
         }[];
      }>({
         endpoint,
         params: {
            id_program_studi: String(content.id_program_studi),
            id_tahun_kurikulum: String(content.id_tahun_kurikulum),
            id_manajemen_capaian: String(content.id),
         },
      });

      const [rows, setRows] = useState<PemetaanCPLMKCollection>([]);
      const [search, setSearch] = useState<string>("");

      useEffect(() => {
         if (isLoading || !contentDetail) return;

         const nextRows: PemetaanCPLMKCollection = contentDetail.matakuliah_kurikulum.map((item) => {
            const hasExisting =
               contentDetail.pemetaan_cpl_mk.length > 0
                  ? contentDetail.pemetaan_cpl_mk.filter((e) => String(e.id_matakuliah) === String(item.id_matakuliah))
                  : [];

            const pemetaan =
               hasExisting.length > 0
                  ? hasExisting
                  : (contentDetail.manajemen_cpl.map((mc) => ({
                       id_manajemen_capaian: String(content.id),
                       id_matakuliah: String(item.id_matakuliah),
                       id_manajemen_cpl: String(mc.id),
                       id_tahun_kurikulum: String(content.id_tahun_kurikulum),
                       is_digunakan: "TIDAK" as IyaTidak,
                    })) ?? []);

            return {
               id_matakuliah: String(item.id_matakuliah),
               semester: String(item.semester),
               kode_mk: item.matakuliah.kode,
               nama_mk: item.matakuliah.nama,
               sks_mk: String(item.matakuliah.sks),
               pemetaan,
            };
         });

         setRows(nextRows);
         form.setFieldValue("pemetaan_cpl_mk", nextRows);
         return () => {};
      }, [content.id, content.id_tahun_kurikulum, contentDetail, form, isLoading]);

      const toggle = useCallback(
         (idMatakuliah: string, cplIndex: number, checked: boolean) => {
            const next = rows.map((row) =>
               row.id_matakuliah !== idMatakuliah
                  ? row
                  : {
                       ...row,
                       pemetaan: row.pemetaan.map((p, j) =>
                          j !== cplIndex ? p : { ...p, is_digunakan: checked ? ("IYA" as IyaTidak) : ("TIDAK" as IyaTidak) },
                       ),
                    },
            );
            setRows(next);
            form.setFieldValue("pemetaan_cpl_mk", next);
         },
         [rows, form],
      );

      const filteredRows = useMemo(() => {
         const keywords = search?.trim()?.toLowerCase();
         if (!keywords) return rows;
         return rows.filter((e) => e.kode_mk?.toLowerCase().includes(keywords) || e.nama_mk?.toLowerCase().includes(keywords));
      }, [rows, search]);

      const columns = useMemo(
         () =>
            defineColumns<PemetaanCPLMKCollection[number]>()([
               {
                  header: "sem",
                  accessorKey: "semester",
                  meta: {
                     className: "text-center",
                  },
               },
               {
                  header: "kode mk",
                  accessorKey: "kode_mk",
                  meta: {
                     className: "text-center",
                  },
               },
               {
                  header: "nama mk",
                  accessorKey: "nama_mk",
               },
               {
                  header: "sks",
                  accessorKey: "sks_mk",
                  meta: {
                     className: "text-center",
                  },
               },
               {
                  header: "pemetaan cpl -> mk",
                  meta: {
                     className: "text-center",
                  },
                  columns:
                     contentDetail?.manajemen_cpl?.map((item, cplIndex) => ({
                        header: item.kode,
                        meta: {
                           className: "text-center",
                        },
                        cell: ({ row }) => {
                           const idMatakuliah = String(row.original.id_matakuliah);
                           const p = rows.find((r) => r.id_matakuliah === idMatakuliah)?.pemetaan?.[cplIndex];
                           return (
                              <div className="flex justify-center m-0 p-0">
                                 <Checkbox
                                    className="m-0 p-0"
                                    checked={p?.is_digunakan === "IYA"}
                                    onCheckedChange={(value) => toggle(idMatakuliah, cplIndex, Boolean(value))}
                                 />
                              </div>
                           );
                        },
                     })) ?? [],
               },
            ]),
         [rows, contentDetail, toggle],
      );

      return (
         <Skeleton loading={isLoading} className="mt-4" name="data_table">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <div className="col-12 col-md-3">
                        <InputGroup>
                           <InputGroupInput
                              placeholder="Pencarian..."
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                              onClick={(e) => e.currentTarget.select()}
                           />
                        </InputGroup>
                     </div>
                  </div>
                  <DataTable usePagination={false} columns={columns} data={filteredRows} />
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
