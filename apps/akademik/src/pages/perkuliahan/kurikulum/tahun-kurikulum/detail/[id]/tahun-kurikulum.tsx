import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Fakultas } from "@/lib/types/fakultas";
import type { ProgramStudi } from "@/lib/types/program_studi";
import React from "react";
import { joinNullable } from "@/lib/utils";

import { withForm } from "@/hooks/form";
import { defaultValues, type ObeDataRow } from "../../utils";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "boneyard-js/react";

type GroupedFakultas = Record<string, { fakultas: Fakultas; items: ProgramStudi[] }>;

const groupByFakultas = (data: ProgramStudi[] = []): GroupedFakultas => {
   return data.reduce<GroupedFakultas>((acc, item) => {
      const key = String(item.fakultas?.id);

      if (!acc[key]) {
         acc[key] = {
            fakultas: item.fakultas,
            items: [],
         };
      }

      acc[key].items.push(item);
      return acc;
   }, {});
};

export const TahunKurikulum = withForm({
   defaultValues: defaultValues,
   props: {
      id: "" as string,
      endpoint: "" as string,
      editForms: false as boolean,
   },
   render: function Render({ form, id, endpoint, editForms }) {
      const { content, isLoading } = useGetQueryDetail<{
         program_studi: ProgramStudi[];
         obe: Record<string, ObeDataRow>;
      }>({
         endpoint: `${endpoint}/obe`,
         id,
      });

      return (
         <Skeleton loading={isLoading} className="mt-4" name="data_table">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3 w-full overflow-hidden rounded-md border">
                  <Table className="w-full border-collapse [&_th]:border [&_td]:border">
                     <TableHeader className="bg-slate-100">
                        <TableRow className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
                           <TableHead rowSpan={2} className="whitespace-normal wrap-break-words align-middle h-8 w-30">
                              kode prodi
                           </TableHead>
                           <TableHead rowSpan={2} className="whitespace-normal wrap-break-words align-middle h-8">
                              nama program studi
                           </TableHead>
                           <TableHead rowSpan={2} className="whitespace-normal wrap-break-words align-middle h-8 text-center">
                              jenis kurikulum
                           </TableHead>
                           <TableHead colSpan={2} className="whitespace-normal wrap-break-words align-middle h-8 text-center">
                              target capaian
                           </TableHead>
                        </TableRow>
                        <TableRow className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
                           <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center w-50">cpl</TableHead>
                           <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center w-50">cpmk</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                        {Object.values(groupByFakultas(content.program_studi)).map((item) => (
                           <React.Fragment key={item.fakultas?.id}>
                              <TableRow className="bg-slate-100">
                                 <TableCell colSpan={5} className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                    {item.fakultas?.nama}
                                 </TableCell>
                              </TableRow>
                              {item.items?.map((row) => (
                                 <TableRow key={`${item.fakultas?.id}-${row.id}`}>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">{row.kode}</TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                       {joinNullable(row.tingkat_pend.jenjang, row.nama)}
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                       <form.AppField name={`obe.${row.id}.jenis`}>
                                          {(field) =>
                                             editForms ? (
                                                <field.Checkbox
                                                   description="OBE"
                                                   className="items-center justify-center"
                                                   checked={field.state.value}
                                                />
                                             ) : content.obe?.[row.id]?.jenis ? (
                                                <Badge variant="default">OBE</Badge>
                                             ) : (
                                                <Badge variant="destructive">Non OBE</Badge>
                                             )
                                          }
                                       </form.AppField>
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                       <form.AppField name={`obe.${row.id}.cpl`}>
                                          {(field) =>
                                             editForms ? (
                                                <field.Input placeholder="CPL" className="text-center" tooltip="Isian antara 0 s.d 100" />
                                             ) : (
                                                content.obe?.[row.id]?.cpl
                                             )
                                          }
                                       </form.AppField>
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                       <form.AppField name={`obe.${row.id}.cpmk`}>
                                          {(field) =>
                                             editForms ? (
                                                <field.Input placeholder="CPMK" className="text-center" tooltip="Isian antara 0 s.d 100" />
                                             ) : (
                                                content.obe?.[row.id]?.cpmk
                                             )
                                          }
                                       </form.AppField>
                                    </TableCell>
                                 </TableRow>
                              ))}
                           </React.Fragment>
                        ))}
                     </TableBody>
                  </Table>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
