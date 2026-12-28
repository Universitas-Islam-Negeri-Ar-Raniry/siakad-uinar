import { useState } from "react";

/**
 * Bernilai `true` hanya sampai pemuatan pertama selesai.
 * Dipakai untuk `<Skeleton loading>` agar form yang sudah tampil tidak
 * disembunyikan lagi (dan input kehilangan fokus) saat ada refetch berikutnya.
 */
export function useInitialLoading(isLoading: boolean) {
   const [hasLoaded, setHasLoaded] = useState(false);

   if (!isLoading && !hasLoaded) {
      setHasLoaded(true);
   }

   return isLoading && !hasLoaded;
}
