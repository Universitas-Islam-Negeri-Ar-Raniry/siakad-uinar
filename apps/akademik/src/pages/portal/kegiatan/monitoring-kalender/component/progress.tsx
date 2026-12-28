import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function ProgressCard({ selesai, total }: { selesai: number; total: number }) {
   const progress = total === 0 ? 0 : Math.round((selesai / total) * 100);

   return (
      <Card>
         <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
               <div>
                  <CardTitle className="text-base">Progress Kalender</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                     {selesai} dari {total} kegiatan telah selesai.
                  </p>
               </div>
               <span className="text-2xl font-bold">{progress}%</span>
            </div>
         </CardHeader>
         <CardContent>
            <Progress value={progress} />
         </CardContent>
      </Card>
   );
}
