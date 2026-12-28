import { Button } from "@/components/ui/button";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { Instansi } from "@/lib/types/instansi";

export default function DetailMitra({ content }: { content?: Instansi }) {
   return (
      <>
         <FieldSet>
            <FieldLegend>Informasi Mitra</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <DetailList col="6">
                     <DetailItem label="Nama Mitra" value={content?.nama} />
                     <DetailItem label="Jenis Mitra" value={content?.jenis_mitra?.nama} />
                  </DetailList>
                  <DetailList col="6">
                     <DetailItem label="Jenis Industri" value={content?.jenis_industri?.nama} />
                     <DetailItem label="Ukuran Mitra" value={content?.ukuran_mitra?.nama} />
                  </DetailList>
               </div>
            </FieldGroup>
         </FieldSet>

         <FieldSet className="mt-4">
            <FieldLegend>Kontak dan Alamat</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <DetailList col="6">
                     <DetailItem label="Telepon" value={content?.telepon} />
                     <DetailItem label="Email" value={content?.email} />
                     <DetailItem
                        label="Website"
                        value={
                           content?.website ? (
                              <Button variant="link" asChild className="m-0 h-5 p-0">
                                 <a href={content.website} target="_blank" rel="noopener noreferrer">
                                    {content.website}
                                 </a>
                              </Button>
                           ) : undefined
                        }
                     />
                  </DetailList>
                  <DetailList col="6">
                     <DetailItem label="Wilayah" value={content?.wilayah?.nama} />
                     <DetailItem label="Alamat" value={content?.alamat} />
                  </DetailList>
               </div>
            </FieldGroup>
         </FieldSet>

         <FieldSet className="mt-4">
            <FieldLegend>Dokumen MoU</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <DetailList col="12">
                     <DetailItem
                        label="File MoU"
                        value={
                           content?.link_file_mou ? (
                              <Button variant="link" asChild className="m-0 h-5 p-0">
                                 <a href={content.link_file_mou} target="_blank" rel="noopener noreferrer">
                                    {content.file_mou || "Lihat file MoU"}
                                 </a>
                              </Button>
                           ) : undefined
                        }
                     />
                  </DetailList>
               </div>
            </FieldGroup>
         </FieldSet>
      </>
   );
}
