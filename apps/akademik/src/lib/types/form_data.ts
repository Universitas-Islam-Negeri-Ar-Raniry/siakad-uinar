export type FormDataValue = string | string[] | Record<string, unknown> | unknown[];

export type FormData = {
   [key: string]: FormDataValue;
};
