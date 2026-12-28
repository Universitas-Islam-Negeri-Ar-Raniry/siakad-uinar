import { Skeleton } from "@/components/ui/skeleton";

export default function CardGridSkeleton({ count = 6 }: { count?: number }) {
   return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Memuat data">
         {Array.from({ length: count }, (_, i) => (
            <Skeleton key={i} className="h-48" />
         ))}
      </div>
   );
}
