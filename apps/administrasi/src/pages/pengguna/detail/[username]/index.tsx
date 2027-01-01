import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { endpoint } from "../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/components/detail";
import type { Pengguna } from "@/lib/types/pengguna";
import { RoleAksesBadge } from "@/components/role-akses-badge";
import { lazy } from "react";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const Modul = lazy(() => import("./modul"));
const ProgramStudi = lazy(() => import("./program-studi"));

export default function Index() {
   const { username } = useParams();

   const { content, isLoading } = useGetQueryDetail<Pengguna>({
      id: username,
      endpoint,
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <Skeleton loading={isLoading} name="pengguna_detail">
         <CardDetail title="Pengguna" endpoint={endpoint}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <DetailList col="6">
                        <DetailItem label="Username" value={content?.username} />
                     </DetailList>
                     <DetailList col="6">
                        <DetailItem label="Role Akses" value={<RoleAksesBadge role={content?.role_akses} />} />
                     </DetailList>
                  </div>
                  <BoneSuspense name="pengguna_detail_modul">
                     <Modul content={content} />
                  </BoneSuspense>
                  <BoneSuspense name="pengguna_detail_program_studi">
                     <ProgramStudi content={content} />
                  </BoneSuspense>
               </FieldGroup>
            </FieldSet>
         </CardDetail>
      </Skeleton>
   );
}
