import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";

type Tab = {
   value: string;
   label: string;
   icon: LucideIcon;
   description?: string;
   isi: ReactNode;
};

/** Tab vertikal pada halaman detail. */
export function TabDetail({ label, tabs }: { label: string; tabs: Tab[] }) {
   // Disimpan sebagai hash agar tetap terbuka setelah dimuat ulang, tetapi tidak ikut terbawa ke daftar.
   const { hash, search } = useLocation();
   const navigate = useNavigate();
   const aktif = tabs.find((tab) => `#${tab.value}` === hash) ?? tabs[0];

   return (
      <Tabs orientation="vertical" value={aktif.value} onValueChange={(value) => navigate({ search, hash: value }, { replace: true })}>
         <TabsList aria-label={label}>
            {tabs.map(({ value, label, icon: Icon }) => (
               <TabsTrigger key={value} value={value}>
                  <Icon aria-hidden="true" /> {label}
               </TabsTrigger>
            ))}
         </TabsList>
         {tabs.map(({ value, label, description, isi }) => (
            <TabsContent key={value} value={value} className="space-y-3 lg:pl-3">
               <div>
                  <h3 className="text-base font-medium">{label}</h3>
                  {description && <p className="text-muted-foreground">{description}</p>}
               </div>
               {isi}
            </TabsContent>
         ))}
      </Tabs>
   );
}
