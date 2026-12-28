import { DetailItem, DetailList } from "@/components/detail";
import type { Instansi } from "@/lib/types/instansi";

export default function Overview({ content }: { content: Instansi }) {
   return (
      <div className="row">
         <DetailList col="6">
            <DetailItem label="Nama Mitra" value={content?.nama} />
            <DetailItem label="Website" value={content?.website} />
         </DetailList>
         <DetailList col="6">
            <DetailItem label="Nomor Telepon" value={content?.telepon} />
            <DetailItem label="Email" value={content?.email} />
         </DetailList>
      </div>
   );
}
