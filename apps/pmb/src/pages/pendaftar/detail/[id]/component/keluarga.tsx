import { DetailItem, DetailList } from "@/components/detail";
import { Button } from "@/components/ui/button";
import { FieldDescription, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { formatTanggalID } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Pencil, Plus, UserRound } from "lucide-react";
import { Fragment, lazy } from "react";
import { useFormOptions } from "../../../component/use-form-options";
import type { PilihanProgramStudiTabProps } from "./pilihan-program-studi";
import {
   isJenisKeluarga,
   JENIS_KELUARGA,
   useKeluarga,
   type AnggotaKeluarga,
   type JenisKeluarga,
   uraiKebutuhanKhusus,
} from "./use-keluarga";

const KeluargaForm = lazy(() => import("./keluarga-form"));

/** Sama dengan tab pilihan program studi: `detailID` berisi jenis anggota keluarga yang sedang diisi/diubah. */
export type KeluargaTabProps = PilihanProgramStudiTabProps;

const DESKRIPSI: Record<JenisKeluarga, string> = {
   ayah: "Data ayah kandung pendaftar.",
   ibu: "Data ibu kandung pendaftar.",
   wali: "Diisi bila pendaftar diasuh oleh selain orang tua.",
};

const nama = (value?: { nama: string | null } | null) => value?.nama ?? undefined;

/** Bitmask diurai ke nama lengkap tiap jenis; bila opsi belum dimuat, pakai nama gabungan dari tabel (mis. "A,B"). */
function useLabelKebutuhanKhusus(data: AnggotaKeluarga | null) {
   const { keluargaOptions } = useFormOptions();
   const ids = uraiKebutuhanKhusus(data?.id_kebutuhan_khusus);

   if (ids.length === 0) return "Tidak ada";

   const labels = ids.map((id) => keluargaOptions.optionsKebutuhanKhusus.find((item) => item.value === String(id))?.label);

   return labels.every(Boolean) ? labels.join(", ") : (nama(data?.kebutuhan_khusus) ?? "-");
}

function AnggotaSection({
   jenis,
   label,
   data,
   onEdit,
}: {
   jenis: JenisKeluarga;
   label: string;
   data: AnggotaKeluarga | null;
   /** Tanpa `onEdit` (tab Ringkasan) tombol isi/ubah tidak ditampilkan. */
   onEdit?: (jenis: JenisKeluarga) => void;
}) {
   const isOrangTua = jenis !== "wali";
   const labelKebutuhanKhusus = useLabelKebutuhanKhusus(data);

   return (
      <FieldSet>
         <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
               <FieldLegend>{label}</FieldLegend>
               <FieldDescription>{DESKRIPSI[jenis]}</FieldDescription>
            </div>
            {onEdit && (
               <Button variant="outline" size="sm" onClick={() => onEdit(jenis)}>
                  {data ? <Pencil /> : <Plus />} {data ? "Ubah" : `Isi Data ${label}`}
               </Button>
            )}
         </div>
         {data ? (
            <div className="row gap-y-1">
               <DetailList col="12 col-md-6">
                  <DetailItem label="Nama" value={data.nama} />
                  {isOrangTua && (
                     <DetailItem label="NIK" value={data.nik ? <span className="font-mono tabular-nums">{data.nik}</span> : undefined} />
                  )}
                  <DetailItem label="Tanggal Lahir" value={data.tanggal_lahir ? formatTanggalID(data.tanggal_lahir) : undefined} />
                  {isOrangTua && <DetailItem label="Kebutuhan Khusus" value={labelKebutuhanKhusus} />}
               </DetailList>
               <DetailList col="12 col-md-6">
                  <DetailItem label="Pendidikan" value={nama(data.jenjang_pend)} />
                  <DetailItem label="Pekerjaan" value={nama(data.pekerjaan)} />
                  <DetailItem label="Penghasilan" value={nama(data.penghasilan)} />
               </DetailList>
            </div>
         ) : (
            <p className="rounded-md border border-dashed px-4 py-3 text-sm text-muted-foreground">
               <UserRound className="mr-2 inline size-4 align-text-bottom" />
               Data {label.toLowerCase()} belum diisi.
            </p>
         )}
      </FieldSet>
   );
}

export default function Keluarga({ content, openForms, detailID, onEdit, onCloseForms, onPendingChange, readOnly = false }: KeluargaTabProps) {
   const idPendaftar = content?.id ?? "";
   const { content: keluarga, isLoading } = useKeluarga(idPendaftar);

   if (openForms && isJenisKeluarga(detailID)) {
      return (
         <BoneSuspense name="pendaftar_detail_keluarga_forms">
            <KeluargaForm idPendaftar={idPendaftar} jenis={detailID} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
         </BoneSuspense>
      );
   }

   return (
      <Skeleton loading={isLoading} name="pendaftar_detail_keluarga">
         <div>
            {JENIS_KELUARGA.map((item, index) => (
               <Fragment key={item.value}>
                  {index > 0 && <FieldSeparator className="my-6" />}
                  <AnggotaSection jenis={item.value} label={item.label} data={keluarga?.[item.value] ?? null} onEdit={readOnly ? undefined : onEdit} />
               </Fragment>
            ))}
         </div>
      </Skeleton>
   );
}
