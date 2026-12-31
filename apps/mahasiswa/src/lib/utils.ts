import { format } from "date-fns";
import { id } from "date-fns/locale";
import type { NavItem } from "@/components/layout/navigation-data";
import { clsx, type ClassValue } from "clsx";
import { useDeferredValue, useMemo } from "react";
import { twMerge } from "tailwind-merge";
import { queryClient } from "@/hooks/queryClient";
import type { AnyFormApi } from "@tanstack/react-form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import "dayjs/locale/id";
import { useGetQuery } from "@/hooks/use-get-query";
import type { RiwayatPendidikan } from "./types/riwayat_pendidikan";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale("id");

export function getNamaHari(tanggal: string | Date, timezoneName = "Asia/Jakarta"): string {
   return dayjs.utc(tanggal).tz(timezoneName).format("dddd");
}

type BaseOption = {
   value: string;
   label: string;
};

export function cn(...inputs: ClassValue[]) {
   return twMerge(clsx(inputs));
}

export const normalizePathname = (pathname: string) => {
   const basename = "/administrasi";
   const pathWithoutBasename =
      pathname === basename ? "/" : pathname.startsWith(`${basename}/`) ? pathname.slice(basename.length) : pathname;

   return pathWithoutBasename.replace(/\/+$/, "") || "/";
};

export const findBreadcrumbTrail = (items: Array<NavItem>, pathname: string, trail: Array<NavItem> = []): Array<NavItem> | null => {
   const normalizedPathname = normalizePathname(pathname);

   for (const item of items) {
      const nextTrail = [...trail, item];
      const normalizedUrl = normalizePathname(item.url);
      const isMatch = normalizedPathname === normalizedUrl;
      const isInSection = normalizedPathname.startsWith(`${normalizedUrl}/`);

      if (isMatch) {
         return nextTrail;
      }

      if (isInSection) {
         if (item.items?.length) {
            const nestedTrail = findBreadcrumbTrail(item.items, normalizedPathname, nextTrail);
            if (nestedTrail) {
               return nestedTrail;
            }
         }
         return nextTrail;
      }
   }
   return null;
};

export const enumToLabel = (value: string | null | undefined): string => {
   if (!value) return "-";

   return value
      .toLowerCase()
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
};

type DynamicFields = Record<string, string>;

export function useSelectOptions<T extends object>(
   items: T[] | undefined,
   valueKey: string,
   labelKey: string,
   extraFields?: DynamicFields,
   isLoading = false,
) {
   return useMemo(() => {
      if (isLoading || !items) {
         return [] as (BaseOption & T & Record<string, string>)[];
      }

      const getNestedValue = (obj: unknown, path: string): unknown =>
         path.split(".").reduce<unknown>((acc, key) => {
            if (acc == null || typeof acc !== "object") {
               return undefined;
            }

            return (acc as Record<string, unknown>)[key];
         }, obj);

      return items.map((item) => {
         const value = getNestedValue(item, valueKey);

         let labelValue = getNestedValue(item, labelKey);

         // multi field label
         if (labelValue === undefined && labelKey.includes(".")) {
            labelValue = labelKey
               .split(".")
               .map((key) => getNestedValue(item, key))
               .filter(Boolean)
               .join(" - ");
         }

         const option = {
            ...item,

            value: String(value ?? ""),
            label: String(labelValue ?? ""),
         } as BaseOption & T & Record<string, string>;

         // backward compatible dengan extraFields
         if (extraFields) {
            Object.entries(extraFields).forEach(([fieldName, fieldPath]) => {
               const fieldValue = getNestedValue(item, fieldPath);

               (option as Record<string, string>)[fieldName] = String(fieldValue ?? "");
            });
         }

         return option;
      });
   }, [items, valueKey, labelKey, extraFields, isLoading]);
}

export function joinNullable(...values: (string | null | undefined)[]): string {
   const filtered = values.filter((v): v is string => Boolean(v && v.trim()));

   return filtered.length && filtered[0] !== "null" && filtered[0] !== "undefined" ? filtered.join(" - ") : "";
}

export const formatTanggalID = (value?: string | Date, pattern: string = "EEEE, dd MMMM yyyy"): string => {
   if (!value) return "-";

   try {
      return format(new Date(value), pattern, {
         locale: id,
      });
   } catch {
      return "-";
   }
};

export function getProgressBadgeClass(percent: number) {
   if (percent <= 20) return "bg-red-500 hover:bg-red-600 text-white";
   if (percent <= 40) return "bg-orange-500 hover:bg-orange-600 text-white";
   if (percent <= 60) return "bg-yellow-400 hover:bg-yellow-500 text-black";
   if (percent <= 80) return "bg-blue-500 hover:bg-blue-600 text-white";
   return "bg-green-600 hover:bg-green-700 text-white";
}

export const refetchByMatcher = async (endpoint: string) => {
   await queryClient.refetchQueries({
      queryKey: [endpoint],
   });
};

export function htmlBrToNewline(text?: string | null): string {
   if (!text) return "";
   return text.replace(/<br\s*\/?>/gi, "\n");
}

export const generateNextPeriode = (lastPeriode: number): number => {
   const tahun = Math.floor(lastPeriode / 10);
   const semester = lastPeriode % 10;

   if (semester === 1) {
      return Number(`${tahun}2`);
   }

   return Number(`${tahun + 1}1`);
};

export const getNamaPeriode = (idPeriode: number): string => {
   const tahun = Math.floor(idPeriode / 10);
   const semester = idPeriode % 10;

   if (![1, 2].includes(semester)) {
      throw new Error(`Format id_periode tidak valid: ${idPeriode}`);
   }

   return `${tahun}/${tahun + 1} ${semester === 1 ? "Ganjil" : "Genap"}`;
};

export const omitKeys = <T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> => {
   const clone = { ...obj };

   keys.forEach((key) => {
      delete clone[key];
   });

   return clone;
};

export const resetFields = <T extends string>(form: AnyFormApi, fields: T[]) => {
   resetServerErrors(form, fields);
   fields.forEach((field) => {
      form.setFieldValue(field, "");
      form.setFieldMeta(field, (prev) => ({
         ...prev,
         errorMap: {
            ...prev.errorMap,
            onChange: undefined,
         },
      }));
   });
};

export const getHariId = (date: string | Date) => {
   const day = dayjs(date).day();
   return day === 0 ? 7 : day;
};

export function getAngkatan(idSemester: number | string): number {
   return Number(String(idSemester).slice(0, 4));
}

export const formatSemester = (semester: number): string => {
   const totalMonths = semester * 6;

   const years = Math.floor(totalMonths / 12);
   const months = totalMonths % 12;

   const parts: string[] = [];

   if (years > 0) {
      parts.push(`${years} Tahun`);
   }

   if (months > 0) {
      parts.push(`${months} Bulan`);
   }

   return parts.join(" ") || "0 Bulan";
};

const numberFormatter = new Intl.NumberFormat("id-ID");

export const formatNumber = (value: number | string | null | undefined): string => {
   if (value === null || value === undefined || value === "") {
      return "0";
   }

   const number = Number(value);

   if (Number.isNaN(number)) {
      return "0";
   }

   return numberFormatter.format(number);
};

export const timeAgo = (date: Date | string | number | null | undefined): string => {
   if (!date) {
      return "-";
   }

   const target = new Date(date);

   if (Number.isNaN(target.getTime())) {
      return "-";
   }

   const now = new Date();

   const diffInSeconds = Math.floor((now.getTime() - target.getTime()) / 1000);

   // Jika tanggal di masa depan
   if (diffInSeconds < 0) {
      return "sebentar lagi";
   }

   if (diffInSeconds < 60) {
      return "baru saja";
   }

   const diffInMinutes = Math.floor(diffInSeconds / 60);

   if (diffInMinutes < 60) {
      return `${diffInMinutes} menit yang lalu`;
   }

   const diffInHours = Math.floor(diffInMinutes / 60);

   if (diffInHours < 24) {
      return `${diffInHours} jam yang lalu`;
   }

   const diffInDays = Math.floor(diffInHours / 24);

   if (diffInDays === 1) {
      return "kemarin";
   }

   if (diffInDays < 7) {
      return `${diffInDays} hari yang lalu`;
   }

   const diffInWeeks = Math.floor(diffInDays / 7);

   if (diffInWeeks < 4) {
      return `${diffInWeeks} minggu yang lalu`;
   }

   const diffInMonths = Math.floor(diffInDays / 30);

   if (diffInMonths < 12) {
      return `${diffInMonths} bulan yang lalu`;
   }

   const diffInYears = Math.floor(diffInDays / 365);

   return `${diffInYears} tahun yang lalu`;
};

export const useCariMahasiswa = (keyword: string) => {
   const deferredSearch = useDeferredValue(keyword);

   const { results } = useGetQuery<RiwayatPendidikan>({
      endpoint: "/portal/mahasiswa/cari-mahasiswa",
      usePagination: false,
      params: deferredSearch ? { keyword: deferredSearch } : {},
      enabled: Boolean(deferredSearch),
   });

   const optionsMahasiswa = useSelectOptions(
      results?.map((item) => ({
         ...item,
         label: joinNullable(item?.nim, item?.mahasiswa?.nama_mahasiswa),
      })) ?? [],
      "id",
      "label",
   );

   return optionsMahasiswa;
};

export const getAliasNama = (nama: string): string => {
   return nama
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((kata) => kata.charAt(0).toUpperCase())
      .join("");
};

export const isNotEmpty = (content: object | null | undefined): boolean => {
   return content != null && Object.keys(content).length > 0;
};

/** Link berasal dari server; hanya http(s) yang boleh dijadikan href. */
export const isSafeUrl = (url?: string | null): url is string => {
   if (!url) return false;

   try {
      const { protocol } = new URL(url);
      return protocol === "http:" || protocol === "https:";
   } catch {
      return false;
   }
};
