export const required = (value: string) => {
   const val = String(value).trim();

   if (val.length < 1) {
      return "Field wajib diisi";
   }

   return undefined;
};

export const greaterThan = (value: string, number: number) => {
   const val = String(value).trim();

   if (val.length < 1) {
      return "Field wajib diisi";
   }

   if (Number(val) === 0 || Number(val) < number) {
      return `Harus lebih besar dari ${number}`;
   }

   return undefined;
};

export const lessThan = (value: string | number | null | undefined, max: number) => {
   if (value === "" || value === null || value === undefined) {
      return undefined;
   }

   const val = Number(value);

   if (!Number.isFinite(val)) {
      return "Harus berupa angka";
   }

   if (val > max) {
      return `Nilai maksimal adalah ${max}`;
   }

   return undefined;
};

export const notInList = (value: string, list: { value: string; label: string }[]) => {
   const val = String(value).trim();

   if (val && !list.map((item) => item.value).includes(val)) {
      return "Silakan pilih opsi yang tersedia";
   }

   return undefined;
};

export const notSameAs = (value: string, otherValue: string) => {
   const val = String(value).trim();
   const other = String(otherValue).trim();

   if (val && val === other) {
      return "Tidak boleh sama dengan field lainnya";
   }

   return undefined;
};

export const validEmail = (value: string) => {
   const val = String(value).trim();

   // optional → kosong dianggap valid
   if (!val) return undefined;

   // validasi email
   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

   if (!emailRegex.test(val)) {
      return "Format email tidak valid";
   }

   return undefined;
};

const toStr = (v: unknown): string => {
   if (typeof v === "object" && v !== null && "value" in v) {
      return String((v as Record<string, unknown>).value ?? "");
   }
   return String(v ?? "");
};

export const composeValidators =
   (...validators: ((val: string) => string | undefined)[]) =>
   (input: string | { value: unknown; field?: { setErrorMap?: (map: Record<string, unknown>) => void } }) => {
      if (typeof input === "object" && input !== null) {
         input.field?.setErrorMap?.({ onServer: undefined });
      }
      const val = typeof input === "object" && input !== null ? toStr(input.value) : toStr(input);
      for (const validator of validators) {
         const error = validator(val);
         if (error) return error;
      }
      return undefined;
   };

export const maxLength = (value: string | number | null | undefined, max: number) => {
   if (value === "" || value === null || value === undefined) {
      return undefined;
   }

   const val = String(value);

   if (val.length > max) {
      return `Maksimal ${max} karakter`;
   }

   return undefined;
};

export const minLength = (value: string | number | null | undefined, min: number) => {
   if (value === "" || value === null || value === undefined) {
      return undefined;
   }

   const val = String(value);

   if (val.length < min) {
      return `Minimal ${min} karakter`;
   }

   return undefined;
};
