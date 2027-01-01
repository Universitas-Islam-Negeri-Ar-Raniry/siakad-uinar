import { BukaBerkasButton } from "@/components/buka-berkas-button";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import type { LampiranSyaratUjianTa } from "@/lib/types/lampiran_syarat_ujian_ta";
import { Loader2, Upload } from "lucide-react";
import { useRef, type ChangeEvent } from "react";
import { endpoint } from "../../../../utils";

export default function SyaratUploadButton({
   idTugasAkhir,
   idSyaratTugasAkhir,
   data,
   uploading,
   disabled,
   onUpload,
}: {
   idTugasAkhir: string;
   idSyaratTugasAkhir: string;
   data?: LampiranSyaratUjianTa;
   uploading: boolean;
   disabled: boolean;
   /** Kosong bila pengguna hanya boleh melihat berkas. */
   onUpload?: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
   const fileInputRef = useRef<HTMLInputElement | null>(null);

   return (
      <ButtonGroup className="border-0 h-6">
         {onUpload && (
            <>
               <Button
                  className="h-6 border-0"
                  variant="outline"
                  aria-label="Unggah berkas"
                  disabled={disabled}
                  onClick={() => fileInputRef.current?.click()}
               >
                  {uploading ? <Loader2 className="animate-spin" /> : <Upload />}
               </Button>
               <input
                  type="file"
                  data-id-syarat-tugas-akhir={idSyaratTugasAkhir}
                  ref={fileInputRef}
                  className="hidden"
                  onChange={onUpload}
               />
            </>
         )}
         {data?.view_link && (
            <BukaBerkasButton
               className="h-6"
               url={`${endpoint}/syarat-ujian/berkas?${new URLSearchParams({
                  id_tugas_akhir: idTugasAkhir,
                  id_syarat_tugas_akhir: idSyaratTugasAkhir,
               })}`}
            >
               Lihat berkas
            </BukaBerkasButton>
         )}
      </ButtonGroup>
   );
}
