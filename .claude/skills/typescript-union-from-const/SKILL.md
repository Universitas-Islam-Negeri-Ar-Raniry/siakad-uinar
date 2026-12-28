---
name: typescript-union-from-const
description: Generate TypeScript union types automatically from readonly arrays declared with as const. Use when extracting types from array values, object properties, enum-like constants, or navigation menu definitions.
---

# TypeScript Union from Const Array

## Tujuan

Membantu menghasilkan TypeScript union type secara otomatis dari array yang menggunakan `as const`.

Gunakan TypeScript utility berupa:

- `typeof`
- Indexed access type `[number]`
- Property access `["propertyName"]`

## Aturan

1. Jangan menuliskan union type secara manual jika sumbernya sudah tersedia dalam array `as const`.
2. Gunakan `(typeof namaArray)[number]` untuk mengambil seluruh tipe elemen array.
3. Gunakan `["value"]` atau property lain untuk mengambil tipe property tertentu.
4. Pertahankan nama variabel dan ikuti pola penamaan type yang digunakan dalam kode.
5. Jangan membuat interface atau object type tambahan jika hanya diminta union type.
6. Pastikan hasilnya tetap type-safe dan tidak menggunakan `any`.

## Contoh

### Input

```typescript
export const detailTabsMenus = [
  { value: "detail-aktivitas", label: "Detail Aktivitas" },
  { value: "mata-kuliah-konversi", label: "Mata Kuliah Konversi" },
  { value: "pembimbing", label: "Pembimbing" },
  { value: "pendaftar", label: "Pendaftar" },
] as const;
```

### Output

```typescript
export type DetailTabsMenu = (typeof detailTabsMenus)[number]["value"];
```

### Hasil tipe

```typescript
type DetailTabsMenu = "detail-aktivitas" | "mata-kuliah-konversi" | "pembimbing" | "pendaftar";
```

## Contoh lainnya

### Array string

Input:

```typescript
export const statusList = ["AKTIF", "NONAKTIF", "DRAFT"] as const;
```

Output:

```typescript
export type Status = (typeof statusList)[number];
```

### Mengambil property lain

Input:

```typescript
export const navMenus = [
  { id: 1, name: "Beranda", url: "/beranda" },
  { id: 2, name: "Akademik", url: "/akademik" },
] as const;
```

Output:

```typescript
export type NavMenuName = (typeof navMenus)[number]["name"];
export type NavMenuUrl = (typeof navMenus)[number]["url"];
```

## Format Jawaban

- Berikan kode TypeScript yang siap digunakan.
- Jelaskan secara singkat jika diperlukan.
- Jangan membuat abstraksi tambahan yang tidak diminta.
- Utamakan solusi paling sederhana dan type-safe.
