/* eslint-disable @typescript-eslint/no-explicit-any */
export function applyServerErrors<
   TForm extends {
      setFieldMeta: (...args: any[]) => any;
   },
>(form: TForm, errors: Record<string, unknown>) {
   for (const [field, message] of Object.entries(errors)) {
      const normalized = field.replace(/\//g, ".").replace(/\.(\d+)/g, "[$1]");
      const messageStr = typeof message === "string" ? message : undefined;

      form.setFieldMeta(normalized as any, (prev: any) => ({
         ...prev,
         errorMap: { ...prev?.errorMap, onServer: messageStr },
      }));

      const segments = normalized.split(".");
      for (let i = segments.length - 1; i > 0; i--) {
         const parentPath = segments.slice(0, i).join(".");
         form.setFieldMeta(parentPath as any, (prev: any) => ({
            ...prev,
            errorMap: { ...prev?.errorMap, onServer: messageStr },
         }));
      }
   }
}
