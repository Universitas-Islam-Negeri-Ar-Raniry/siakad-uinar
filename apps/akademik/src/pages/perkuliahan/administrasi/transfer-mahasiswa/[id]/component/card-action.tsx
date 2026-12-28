import { Button } from "@/components/ui/button";
import { withForm } from "@/hooks/form";
import { Edit, Save, X } from "lucide-react";
import { appFormValues } from "../../utils";
import { useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { Spinner } from "@/components/ui/spinner";

export const CardAction = withForm({
   defaultValues: appFormValues,
   props: {
      isPending: false as boolean,
      openForms: false as boolean,
      setOpenForms: (() => {}) as (value: boolean) => void,
   },
   render: function Render({ form, isPending, openForms, setOpenForms }) {
      const handleSubmit = useCallback(async () => {
         resetServerErrors(form);
         await form.handleSubmit();
      }, [form]);

      return openForms ? (
         <>
            <Button variant="destructive" onClick={() => setOpenForms(false)} disabled={isPending}>
               <X /> Batal
            </Button>
            <Button onClick={handleSubmit} disabled={isPending}>
               {isPending ? <Spinner /> : <Save />} Simpan
            </Button>
         </>
      ) : (
         <Button className="bg-yellow-600 hover:bg-yellow-700" onClick={() => setOpenForms(true)}>
            <Edit /> Ubah Data
         </Button>
      );
   },
});
