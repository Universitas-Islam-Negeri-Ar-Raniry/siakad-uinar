import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { modules } from "@/lib/module";
import type { Pengguna } from "@/lib/types/pengguna";

export default function Modul({ content }: { content: Pengguna }) {
   const accessibleModules = modules.filter((item) =>
      content.pengguna_module_akses.some(({ module_slug }) => module_slug === item.id),
   );

   return (
      <div className="mt-4 grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
         {accessibleModules.map((item) => {
            return (
               <Item variant="outline" key={item.id}>
                  <ItemMedia>
                     <item.icon className="size-10" />
                  </ItemMedia>
                  <ItemContent>
                     <ItemTitle>{item.title}</ItemTitle>
                     <ItemDescription>{item.description}</ItemDescription>
                  </ItemContent>
               </Item>
            );
         })}
      </div>
   );
}
