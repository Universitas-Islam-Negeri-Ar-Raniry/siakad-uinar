import type { LowonganMbkm } from "@/lib/types/lowongan_mbkm";
import { BoneSuspense } from "boneyard-js/react";
import { lazy } from "react";

const DataAktivitas = lazy(() => import("./data-aktivitas"));
const InstansiTujuan = lazy(() => import("./instansi-tujuan"));
const RincianAktivitas = lazy(() => import("./rincian-aktivitas"));

export default function DetailAktivitas({ content }: { content?: LowonganMbkm }) {
   return (
      <>
         <BoneSuspense name="penawaran_mbkm_lowongan_detail_data_aktivitas">
            <DataAktivitas content={content} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="penawaran_mbkm_lowongan_detail_instansi_tujuan">
            <InstansiTujuan content={content} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="penawaran_mbkm_lowongan_detail_rincian_aktivitas">
            <RincianAktivitas content={content} />
         </BoneSuspense>
      </>
   );
}
