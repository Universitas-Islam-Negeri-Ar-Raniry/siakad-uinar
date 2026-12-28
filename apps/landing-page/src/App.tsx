import { lazy } from "react";
import { BoneSuspense } from "boneyard-js/react";
import Background from "./component/background";

const MainContainer = lazy(() => import("./component/main-container"));

export default function App() {
   return (
      <div className="min-h-screen bg-slate-100 font-sans text-slate-800 relative">
         <Background />

         <BoneSuspense name="main_container">
            <MainContainer />
         </BoneSuspense>
      </div>
   );
}
