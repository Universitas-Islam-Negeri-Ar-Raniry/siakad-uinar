export function getFieldError(field: {
   state: {
      meta: {
         errors?: unknown[];
      };
   };
}): string {
   const err = field.state.meta.errors?.find((e) => typeof e === "string" && e.length > 0);

   return err ? String(err) : "";
}
