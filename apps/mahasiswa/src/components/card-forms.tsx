import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ReactNode } from "react";
import { Button } from "./ui/button";
import { ChevronLeft, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Spinner } from "./ui/spinner";
import { type FormData } from "@/lib/types/form_data";

type Props = {
   title?: string;
   endpoint: string;
   id?: string;
   children?: ReactNode;
   formData?: FormData;
   setErrors?: (error: FormData) => void;
   redirect?: boolean;
   redirectURL?: string;
   onSaveClick?: () => void;
   isPending?: boolean;
};

export default function CardForms({
   title,
   children,
   endpoint,
   id,
   formData,
   redirect = true,
   redirectURL,
   onSaveClick,
   isPending: isPendingOverride,
}: Props) {
   const navigate = useNavigate();

   const { onSubmit, isPending } = useSubmitData({
      id: id ?? "",
      formData,
      endpoint: endpoint ?? "",
      refetchQuery: [[endpoint]],
      redirect,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success && redirect) {
            navigate(redirectURL ?? "");
         }
      },
   });
   const pendingState = isPendingOverride ?? isPending;
   const handleSaveClick = onSaveClick ?? (() => onSubmit?.());

   return (
      <Card>
         <CardHeader className="max-sm:has-data-[slot=card-action]:grid-cols-1">
            <CardTitle>Detail {title}</CardTitle>
            <CardDescription>Menampilkan informasi lengkap {title?.toLowerCase()} yang tersedia pada sistem.</CardDescription>
            <CardAction className="max-sm:col-start-1 max-sm:row-span-1 max-sm:row-start-3 max-sm:mt-2 max-sm:justify-self-start">
               <ButtonGroup>
                  <Button variant="outline" onClick={() => navigate(endpoint)} className="hover:cursor-pointer">
                     <ChevronLeft /> Kembali Ke Daftar
                  </Button>
                  <Button type="button" disabled={pendingState} onClick={handleSaveClick} className="hover:cursor-pointer">
                     {pendingState ? <Spinner /> : <Save />} Simpan
                  </Button>
               </ButtonGroup>
            </CardAction>
         </CardHeader>
         <CardContent>{children}</CardContent>
      </Card>
   );
}
