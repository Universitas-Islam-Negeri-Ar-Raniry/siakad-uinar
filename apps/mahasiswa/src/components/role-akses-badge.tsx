import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type Roleakses } from "@/lib/types/roleakses";

interface RoleAksesBadgeProps {
   role: Roleakses;
}

const roleAksesConfig: Record<Roleakses, { label: string; className?: string }> = {
   super_admin: {
      label: "Super Admin",
      className: "border-purple-200 bg-purple-100 text-purple-700 dark:border-purple-800 dark:bg-purple-950 dark:text-purple-300",
   },
   operator: {
      label: "Operator",
      className: "border-blue-200 bg-blue-100 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300",
   },
   dosen: {
      label: "Dosen",
      className: "border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
   },
   mahasiswa: {
      label: "Mahasiswa",
      className: "border-orange-200 bg-orange-100 text-orange-700 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300",
   },
};

export function RoleAksesBadge({ role }: RoleAksesBadgeProps) {
   const config = roleAksesConfig[role];

   return (
      <Badge variant="outline" className={cn("font-medium", config.className)}>
         {config.label}
      </Badge>
   );
}
