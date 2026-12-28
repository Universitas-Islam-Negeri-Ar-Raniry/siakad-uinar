import CardTable from "@/components/card-table";
import { endpoint, type ContentOptions } from "./utils";
import { defineColumns } from "@/lib/define-columns";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import { lazy, useCallback, useDeferredValue, useMemo, useState } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Checkbox } from "@/components/ui/checkbox";
import {
   Dialog,
   DialogClose,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
   DialogTrigger,
} from "@/components/ui/dialog";
import { Save, UserCog, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCariPegawai } from "@/lib/simpeg";
import { useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { ButtonGroup } from "@/components/ui/button-group";
import { Spinner } from "@/components/ui/spinner";
import { infoPembimbingAkademikFormDefaults } from "@/lib/types/info_pembimbing_akademik";
import { BoneSuspense } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Record<string, string>>({});
   const [selectedIds, setSelectedIds] = useState<string[]>([]);
   const [open, setOpen] = useState(false);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const resolvedParams = useMemo(() => {
      const activePeriode = contentOptions?.periode?.find((e) => e.status === "AKTIF");
      return {
         ...params,
         id_periode: params.id_periode ?? activePeriode?.id_periode ?? "",
      };
   }, [params, contentOptions]);

   const form = useAppForm({
      defaultValues: {
         ...infoPembimbingAkademikFormDefaults,
         dosen: { value: "", label: "" },
         id_periode: "",
      },
      onSubmit: ({ value }) => {
         onSubmit({
            nip: value.dosen.value,
            nama: value.dosen.label,
            nomor_sk: value.nomor_sk,
            tanggal_sk: value.tanggal_sk || null,
            selectedIds,
            ...resolvedParams,
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            setSelectedIds([]);
            setOpen(false);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const [cariDosen, setCariDosen] = useState<string>("");

   const deferredCariDosen = useDeferredValue(cariDosen);
   const dosenQuery = deferredCariDosen.length >= 3 ? deferredCariDosen : undefined;

   const { data: daftarPembimbing } = useCariPegawai(dosenQuery);

   const optionsPembimbing = useSelectOptions(daftarPembimbing, "id", "id.nama");

   if (isLoadingOptions) {
      return <div>loading...</div>;
   }

   return (
      <CardTable
         title="Pembimbing Akademik"
         endpoint={endpoint}
         cardAction={
            selectedIds.length > 0 && (
               <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                     <Button>
                        <UserCog /> Atur Pembimbing Akademik ({selectedIds.length})
                     </Button>
                  </DialogTrigger>
                  <DialogContent
                     className="w-[30%]"
                     onPointerDownOutside={(e) => {
                        if (e.target instanceof Element && e.target.closest('[data-slot="combobox-content"]')) {
                           e.preventDefault();
                        }
                     }}
                  >
                     <DialogHeader>
                        <DialogTitle>Set Pembimbing Akademik</DialogTitle>
                        <DialogDescription>
                           Pilih dosen yang akan ditetapkan sebagai pembimbing akademik bagi mahasiswa yang dipilih. Perubahan akan disimpan
                           setelah Anda mengonfirmasi tindakan ini.
                        </DialogDescription>
                     </DialogHeader>
                     <FieldSet>
                        <FieldGroup className="gap-3">
                           <div className="row">
                              <form.AppField name="dosen">
                                 {(field) => (
                                    <field.Combobox
                                       label="Dosen"
                                       onSearch={setCariDosen}
                                       options={optionsPembimbing}
                                       error={getFieldError(field)}
                                    />
                                 )}
                              </form.AppField>
                           </div>
                           <div className="row">
                              <form.AppField name="nomor_sk">{(field) => <field.Input label="Nomor SK" col="6" />}</form.AppField>
                              <form.AppField name="tanggal_sk">{(field) => <field.DatePicker label="Tanggal SK" col="6" />}</form.AppField>
                           </div>
                        </FieldGroup>
                     </FieldSet>
                     <DialogFooter>
                        <ButtonGroup>
                           <DialogClose asChild>
                              <Button variant="outline">
                                 <X />
                                 Batal
                              </Button>
                           </DialogClose>
                           <Button type="submit" disabled={isPending} onClick={handleSubmit}>
                              {isPending ? <Spinner /> : <Save />} Simpan
                           </Button>
                        </ButtonGroup>
                     </DialogFooter>
                  </DialogContent>
               </Dialog>
            )
         }
         columns={defineColumns<RiwayatPendidikan>()([
            {
               header: ({ table }) => (
                  <div className="flex items-center justify-center">
                     <Checkbox
                        checked={table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? "indeterminate" : false}
                        onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
                     />
                  </div>
               ),
               cell: ({ row }) => (
                  <div className="flex items-center justify-center">
                     <Checkbox checked={row.getIsSelected()} onCheckedChange={row.getToggleSelectedHandler()} />
                  </div>
               ),
               meta: {
                  className: "text-center w-10",
               },
            },
            {
               header: "nim",
               accessorKey: "nim",
            },
            {
               header: "nama mahasiswa",
               accessorKey: "mahasiswa.nama_mahasiswa",
            },
            {
               header: "angkatan",
               accessorKey: "angkatan",
               meta: {
                  className: "text-center",
               },
            },
            {
               header: "status",
               accessorKey: "status_semester.status_mahasiswa.nama",
            },
            {
               header: "smt",
               accessorKey: "status_semester.semester",
               meta: {
                  className: "text-center",
               },
            },
            {
               header: "sks",
               accessorKey: "status_semester.sks_semester",
               meta: {
                  className: "text-center",
               },
            },
            {
               header: "total sks",
               accessorKey: "status_semester.total_sks",
               meta: {
                  className: "text-center",
               },
            },
            {
               header: "pembimbing",
               accessorKey: "pembimbing_akademik.periode_bimbingan.dosen_pembimbing.nama",
            },
         ])}
         params={resolvedParams}
         enableRowSelection
         getRowId={(row) => String(row.id)}
         onSelectionChange={setSelectedIds}
         searchNode={
            <BoneSuspense name="perkuliahan_administrasi_pembimbing_akademik_filter">
               <Filter
                  {...contentOptions}
                  search={search}
                  setSearch={setSearch}
                  handleSearch={handleSearch}
                  params={resolvedParams}
                  setParams={setParams}
               />
            </BoneSuspense>
         }
      />
   );
}
