import { useDeferredValue } from "react";

export function useDeferredQuery(value: string, minLength = 3) {
   const deferred = useDeferredValue(value);

   return deferred.length >= minLength ? deferred : undefined;
}
