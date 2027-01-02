import { cn } from "@/lib/utils";

type DetailListProps = {
   children: React.ReactNode;
   col?: string;
};

export const DetailList = ({ children, col = "12" }: DetailListProps) => {
   return (
      <div className={cn("col-12", `col-lg-${col}`)}>
         <div className="grid grid-cols-[max-content_auto_minmax(0,1fr)] gap-x-2 gap-y-1">{children}</div>
      </div>
   );
};

type DetailItemProps = {
   label: string;
   value?: React.ReactNode;
};

export const DetailItem = ({ label, value }: DetailItemProps) => {
   const safeValue =
      typeof value === "string" ? (value !== "undefined" && value !== "null" && value.trim() !== "" ? value : "-") : (value ?? "-");

   return (
      <>
         <span className="text-muted-foreground text-sm">{label}</span>
         <span>:</span>
         <span className="wrap-anywhere text-sm [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4">{safeValue}</span>
      </>
   );
};
