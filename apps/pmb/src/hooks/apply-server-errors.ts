type MetaField = { errorMap?: Record<string, unknown> } | undefined;

// Parameter `never`: menerima setFieldMeta dari form apa pun tanpa bergantung pada tipe nama field-nya.
type FormDenganMeta = {
   setFieldMeta: (field: never, updater: never) => unknown;
};

export function applyServerErrors(form: FormDenganMeta, errors: Record<string, unknown>) {
   const setErrorServer = (field: string, pesan: string | undefined) => {
      const updater = (prev: MetaField) => ({
         ...prev,
         errorMap: { ...prev?.errorMap, onServer: pesan },
      });
      form.setFieldMeta(field as never, updater as never);
   };

   for (const [field, message] of Object.entries(errors)) {
      const normalized = field.replace(/\//g, ".").replace(/\.(\d+)/g, "[$1]");
      const messageStr = typeof message === "string" ? message : undefined;

      setErrorServer(normalized, messageStr);

      const segments = normalized.split(".");
      for (let i = segments.length - 1; i > 0; i--) {
         setErrorServer(segments.slice(0, i).join("."), messageStr);
      }
   }
}
