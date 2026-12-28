import { ToggleGroup as ShadcnToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Props } from "./types";
import { useFieldContext } from "./context";
import { cn } from "@/lib/utils";

export default function ToggleGroup({ options }: Props) {
   const field = useFieldContext();

   return (
      <div className="flex justify-center">
         <ShadcnToggleGroup
            type="single"
            className={cn("h-6")}
            variant="outline"
            size="sm"
            value={field.state.value == null ? "" : String(field.state.value)}
            onValueChange={(nextValue) => field.handleChange(nextValue)}
            onBlur={field.handleBlur}
         >
            {options?.map((item) => {
               return (
                  <ToggleGroupItem key={item.value} value={item.value} className="hover:cursor-pointer">
                     {item.label}
                  </ToggleGroupItem>
               );
            })}
         </ShadcnToggleGroup>
      </div>
   );
}
