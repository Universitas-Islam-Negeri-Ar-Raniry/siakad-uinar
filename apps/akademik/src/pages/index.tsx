import { BoneSuspense } from "boneyard-js/react";
import { lazy } from "react";

const Beranda = lazy(() => import("./beranda"));

export default function Index() {
   return (
      <BoneSuspense name="beranda">
         <Beranda />
      </BoneSuspense>
   );
}
