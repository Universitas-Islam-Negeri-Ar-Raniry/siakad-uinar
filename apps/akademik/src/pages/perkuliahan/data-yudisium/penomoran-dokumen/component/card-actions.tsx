import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { BadgeCheck, FileBadge, FileText, GraduationCap } from "lucide-react";

export default function CardActions() {
   return (
      <ButtonGroup>
         <Button variant="outline" className="border-blue-500/30 bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 hover:text-blue-700">
            <FileText /> Penomoran SK
         </Button>

         <Button
            variant="outline"
            className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 hover:text-emerald-700"
         >
            <GraduationCap /> Penomoran Ijazah
         </Button>

         <Button
            variant="outline"
            className="border-violet-500/30 bg-violet-500/10 text-violet-600 hover:bg-violet-500/20 hover:text-violet-700"
         >
            <FileBadge /> Penomoran Transkrip
         </Button>

         <Button
            variant="outline"
            className="border-amber-500/30 bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 hover:text-amber-700"
         >
            <BadgeCheck /> Penomoran SKPI
         </Button>
      </ButtonGroup>
   );
}
