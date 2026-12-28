import CardDetail from "@/components/card-detail";
import { GagalMemuat } from "@/components/gagal-memuat";
import { DetailItem, DetailList } from "@/components/detail";
import {
   AlertDialog,
   AlertDialogAction,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
   AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Power, PowerOff } from "lucide-react";
import { lazy } from "react";
import { useParams } from "react-router-dom";
import { daftarIzin, endpoint, type Aplikasi } from "../../utils";

const DaftarKunci = lazy(() => import("./daftar-kunci"));
const LogAkses = lazy(() => import("./log-akses"));

export default function Index() {
   const { id } = useParams();
   const { content, isLoading, error, refetch } = useGetQueryDetail<Aplikasi>({ id, endpoint });

   const { onSubmit, isPending } = useSubmitData({
      endpoint: `${endpoint}/${id}/status`,
      redirect: false,
      refetchQuery: [[endpoint], [`${endpoint}/${id}`]],
   });

   const aktif = content.aktif === "IYA";
   const izin = daftarIzin.filter((item) => content.izin?.includes(item.id)).map((item) => item.title);

   if (error) {
      return <GagalMemuat title="Data aplikasi" onRetry={() => void refetch()} />;
   }

   return (
      <Skeleton loading={isLoading} name="aplikasi_internal_detail">
         <CardDetail
            title="Aplikasi Internal"
            endpoint={endpoint}
            cardAction={
               content.id &&
               (aktif ? (
                  <AlertDialog>
                     <AlertDialogTrigger asChild>
                        <Button variant="destructive" disabled={isPending}>
                           <PowerOff /> Nonaktifkan
                        </Button>
                     </AlertDialogTrigger>
                     <AlertDialogContent>
                        <AlertDialogHeader>
                           <AlertDialogTitle>Nonaktifkan {content.nama}?</AlertDialogTitle>
                           <AlertDialogDescription>Aplikasi ini akan langsung kehilangan akses.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                           <AlertDialogCancel>Batal</AlertDialogCancel>
                           <AlertDialogAction onClick={() => onSubmit({ aktif: "TIDAK" })}>
                              Nonaktifkan
                           </AlertDialogAction>
                        </AlertDialogFooter>
                     </AlertDialogContent>
                  </AlertDialog>
               ) : (
                  <Button disabled={isPending} onClick={() => onSubmit({ aktif: "IYA" })}>
                     <Power /> Aktifkan
                  </Button>
               ))
            }
         >
            <div className="space-y-6">
               <div className="row">
                  <DetailList col="6">
                     <DetailItem label="Nama" value={content.nama} />
                     <DetailItem label="Penanggung Jawab" value={content.penanggung_jawab} />
                     <DetailItem
                        label="Status"
                        value={aktif ? <Badge variant="secondary">Aktif</Badge> : <Badge variant="destructive">Nonaktif</Badge>}
                     />
                  </DetailList>
                  <DetailList col="6">
                     <DetailItem label="Izin" value={izin.join(", ")} />
                     <DetailItem label="Batas Permintaan" value={`${content.batas_per_menit ?? "-"} per menit`} />
                  </DetailList>
               </div>
               {content.id && (
                  <>
                     <BoneSuspense name="aplikasi_internal_detail_daftar_kunci">
                        <DaftarKunci aplikasi={content} />
                     </BoneSuspense>
                     <BoneSuspense
                        name="aplikasi_internal_detail_log_akses"
                        fallback={<p className="text-muted-foreground text-sm">Memuat log akses...</p>}
                     >
                        <LogAkses key={content.id} idAplikasi={content.id} />
                     </BoneSuspense>
                  </>
               )}
            </div>
         </CardDetail>
      </Skeleton>
   );
}
