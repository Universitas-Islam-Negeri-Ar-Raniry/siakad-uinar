import { lazy } from "react";
import { BoneSuspense } from "boneyard-js/react";

const Header = lazy(() => import("./header"));
const Footer = lazy(() => import("./footer"));
const ContentBody = lazy(() => import("./content-body"));

export default function MainContainer() {
   return (
      <div className="relative z-10 max-w-7xl mx-auto min-h-screen flex flex-col shadow-2xl bg-slate-50/80 backdrop-blur-sm sm:my-0 sm:rounded-none border border-slate-200 overflow-hidden">
         <BoneSuspense name="main_container_component_header">
            <Header />
         </BoneSuspense>

         <BoneSuspense name="main_container_component_content_body">
            <ContentBody />
         </BoneSuspense>

         <BoneSuspense name="main_container_component_footer">
            <Footer />
         </BoneSuspense>
      </div>
   );
}
