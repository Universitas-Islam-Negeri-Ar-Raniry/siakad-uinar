import type { ReactNode } from "react";

export type Props = {
   type?: string;
   col?: string;
   label?: string;
   error?: string;
   required?: boolean;
   autoFocus?: boolean;
   name?: string;
   placeholder?: string;
   maxLength?: number;
   max?: number;
   disabled?: boolean;
   onChange?: (value: string) => void;
   onBlur?: () => void;
   value?: string;
   options?: { value: string; label: string }[];
   onSearch?: (value: string) => void;
   isLoading?: boolean;
   description?: string;
   height?: number;
   className?: string;
   tooltip?: string;
   checked?: boolean;
   multiple?: boolean;
   onCheckedChange?: (checked: boolean) => void;
   groupClassName?: string;
   onFocus?: boolean;
   toolbar?: string;
   groupAddon?: ReactNode;
   /** DatePicker: jumlah tahun ke depan dari tahun sekarang yang tersedia di dropdown tahun. */
   futureYears?: number;
};
