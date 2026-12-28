import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useFormContext } from "./context";

export function SubscribeButton({ label }: { label: string }) {
   const form = useFormContext();

   return (
      <form.Subscribe selector={(state) => state.isSubmitting}>
         {(isSubmitting) => (
            <Button type="submit" disabled={isSubmitting}>
               {isSubmitting ? <Spinner /> : <Save />} {label}
            </Button>
         )}
      </form.Subscribe>
   );
}
