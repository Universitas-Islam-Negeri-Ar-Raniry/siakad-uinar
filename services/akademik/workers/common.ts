export const mapWithConcurrency = async <T, R>(
   items: T[],
   concurrency: number,
   mapper: (item: T, index: number) => Promise<R>,
): Promise<R[]> => {
   const results = new Array<R>(items.length);
   let nextIndex = 0;

   const workers = Array.from({ length: Math.max(1, Math.min(concurrency, items.length)) }, async () => {
      while (true) {
         const index = nextIndex++;
         if (index >= items.length) {
            break;
         }
         results[index] = await mapper(items[index], index);
      }
   });

   await Promise.all(workers);

   return results;
};
