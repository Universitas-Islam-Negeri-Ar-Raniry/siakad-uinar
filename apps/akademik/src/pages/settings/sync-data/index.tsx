import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { syncGroups } from "./sync-config";
import SyncItems from "./component/sync-items";
import { useGetQuery } from "@/hooks/use-get-query";

type SyncJob = {
   id: string;
   type: string;
   status: "queued" | "processing" | "completed" | "failed";
};

export default function Index() {
   const { results, isLoading } = useGetQuery<SyncJob>({
      endpoint: "/settings/sync/sync-status",
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   const getActiveJob = (type: string) =>
      results.find((job) => job.type === type && (job.status === "queued" || job.status === "processing"));

   return (
      <Card>
         <CardHeader>
            <div className="flex items-start justify-between">
               <div>
                  <CardTitle>Download Sinkronisasi</CardTitle>
                  <CardDescription>Unduh data dari sistem eksternal sesuai kebutuhan.</CardDescription>
               </div>
               <Badge variant="secondary">{syncGroups.length} Endpoint</Badge>
            </div>
         </CardHeader>
         <CardContent className="space-y-3">
            <div
               className="grid gap-6"
               style={{
                  gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
               }}
            >
               {syncGroups.map((item) => (
                  <SyncItems
                     key={item.id}
                     id={item.id}
                     title={item.title}
                     source={item.source}
                     icon={item.icon}
                     endpoint={item.endpoint}
                     params={item.params}
                     activeJob={getActiveJob(item.jobType ?? item.id)}
                  />
               ))}
            </div>
         </CardContent>
         <CardFooter className="justify-between text-sm text-muted-foreground">
            <span>Pilih data yang ingin disinkronkan.</span>
         </CardFooter>
      </Card>
   );
}
