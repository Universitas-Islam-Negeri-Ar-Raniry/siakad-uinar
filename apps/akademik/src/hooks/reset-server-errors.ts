interface FieldMeta {
   errorMap?: Record<string, unknown>;
   [key: string]: unknown;
}

interface FormState {
   state: {
      values: Record<string, unknown>;
      fieldMeta?: Record<string, FieldMeta>;
   };
   setFieldMeta: (fieldName: string, callback: (prev: FieldMeta) => FieldMeta) => void;
}

function collectDottedPaths(obj: Record<string, unknown>, prefix = ""): string[] {
   return Object.entries(obj).flatMap(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      if (value !== null && typeof value === "object" && !Array.isArray(value)) {
         return [path, ...collectDottedPaths(value as Record<string, unknown>, path)];
      }
      return [path];
   });
}

export function resetServerErrors(form: unknown, fields?: string | string[]) {
   const formData = form as FormState;

   const targetFields =
      fields !== undefined
         ? Array.isArray(fields)
            ? fields
            : [fields]
         : formData.state.fieldMeta
           ? Object.keys(formData.state.fieldMeta)
           : collectDottedPaths(formData.state.values);

   targetFields.forEach((fieldName) => {
      formData.setFieldMeta(fieldName, (prev: FieldMeta) => ({
         ...(prev ?? {}),
         errorMap: {
            ...(prev?.errorMap ?? {}),
            onServer: undefined,
         },
      }));
   });
}
