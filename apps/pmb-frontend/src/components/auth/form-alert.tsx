import { cn } from "cn";

export default function FormAlert({ message, tone = "error" }: { message: string | null; tone?: "error" | "success" }) {
   if (!message) return null;

   return (
      <p
         role={tone === "error" ? "alert" : "status"}
         className={cn(
            "rounded-lg border px-3 py-2 text-sm",
            tone === "error" ? "border-destructive/30 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-foreground",
         )}
      >
         {message}
      </p>
   );
}
