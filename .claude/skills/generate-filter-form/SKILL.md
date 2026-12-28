---
name: generate-filter-form
description: Generate, add, or modify filter forms on React list pages using the project's established CardTable, useState, Params, Combobox, InputGroup, lazy loading, and BoneSuspense patterns. Use when asked to add search, filters, or filtering functionality to a data table.
---

# Generate Filter Form

## 1. Purpose

Skill ini digunakan untuk membuat atau menambahkan form filter pada halaman list data di aplikasi React.

Gunakan pola implementasi filter yang sudah digunakan dalam project sebagai standar utama.

Fokus skill ini:

- Search input.
- Filter menggunakan Combobox.
- Filter menggunakan Select atau komponen filter lain yang tersedia.
- State management menggunakan `useState`.
- Konfigurasi parameter filter pada `utils.ts`.
- Komponen filter terpisah pada `component/filter.tsx`.
- Lazy loading menggunakan `React.lazy`.
- Loading fallback menggunakan `BoneSuspense`.
- Integrasi filter dengan `CardTable`.

Skill ini hanya menangani fitur filter. Jangan mengubah implementasi CRUD yang tidak berkaitan dengan kebutuhan filter.

## 2. Technology Stack

Gunakan teknologi dan komponen yang sudah tersedia pada project:

- React 19
- TypeScript (strict mode)
- React Router DOM
- TanStack Query melalui custom hooks
- Tailwind CSS
- Shadcn UI
- Boneyard JS
- Lucide React

Komponen utama:

- `CardTable`
- `Combobox`
- `InputGroup`
- `InputGroupAddon`
- `InputGroupButton`
- `InputGroupInput`
- `BoneSuspense`

Jangan menambahkan library baru jika kebutuhan dapat diselesaikan menggunakan library yang sudah tersedia.

## 3. Reference Implementation

Gunakan pola berikut sebagai referensi utama.

### Folder Structure

```text
module-name/
├── index.tsx
├── utils.ts
└── component/
    └── filter.tsx
```

### State Management

State filter dikelola di `index.tsx`.

```tsx
const [search, setSearch] = useState<string>("");
const [params, setParams] = useState<Params>(defaultParams);

const handleSearch = () => {
  setParams((prev) => ({
    ...prev,
    search,
  }));
};
```

### Filter Parameters

Parameter filter didefinisikan pada `utils.ts`.

```tsx
import type { Dispatch, SetStateAction } from "react";

export const defaultParams = {
  search: "",
  id_periode: "",
  id_kategori_edom: "",
  id_tingkat_pend: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
  params: Params;
  search: string;
  handleSearch: () => void;
  setSearch: Dispatch<SetStateAction<string>>;
  setParams: Dispatch<SetStateAction<Params>>;
}
```

### Filter Component

Komponen filter dibuat secara terpisah pada `component/filter.tsx`.

### Lazy Loading

Gunakan `React.lazy` untuk memuat komponen filter.

### Loading

Gunakan `BoneSuspense` sebagai wrapper komponen filter.

## 4. Analyze Existing Project

Sebelum membuat filter, periksa source code project terlebih dahulu.

Identifikasi:

1. File `index.tsx` halaman list.
2. File `utils.ts` jika tersedia.
3. Implementasi `CardTable`.
4. Implementasi `Combobox`.
5. Implementasi `InputGroup`.
6. Custom hooks untuk mengambil options.
7. Parameter API yang mendukung filtering.
8. Pola filter yang sudah digunakan pada modul lain.

Prioritaskan reuse terhadap implementasi existing.

Jangan mengasumsikan nama parameter API atau bentuk options tanpa memeriksa source code.

## 5. Filter Configuration (utils.ts)

Konfigurasi filter harus berada pada `utils.ts`.

### Standard Template

```tsx
import type { Dispatch, SetStateAction } from "react";

export const defaultParams = {
  search: "",
  id_periode: "",
  id_kategori_edom: "",
  id_tingkat_pend: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
  params: Params;
  search: string;
  handleSearch: () => void;
  setSearch: Dispatch<SetStateAction<string>>;
  setParams: Dispatch<SetStateAction<Params>>;
}
```

### Rules

1. Gunakan `defaultParams` sebagai nilai awal filter.
2. Gunakan `typeof defaultParams` untuk menghasilkan tipe `Params`.
3. Gunakan `FilterParams` sebagai kontrak props komponen filter.
4. Tambahkan parameter berdasarkan kebutuhan endpoint.
5. Jangan menambahkan parameter yang tidak digunakan API.
6. Gunakan nama parameter sesuai kontrak API.
7. Gunakan nilai default yang sesuai dengan tipe parameter.
8. Jangan mendefinisikan parameter filter ulang di file lain.
9. Jangan menghapus parameter existing ketika menambahkan filter baru.
10. Jika `utils.ts` sudah berisi konfigurasi lain, pertahankan seluruh konfigurasi tersebut.

### Example

Jika filter membutuhkan search, periode, fakultas, dan program studi:

```tsx
export const defaultParams = {
  search: "",
  id_periode: "",
  id_fakultas: "",
  id_program_studi: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
  params: Params;
  search: string;
  handleSearch: () => void;
  setSearch: Dispatch<SetStateAction<string>>;
  setParams: Dispatch<SetStateAction<Params>>;
}
```

Jangan menggunakan parameter contoh jika tidak dibutuhkan oleh modul yang sedang dibuat.

## 6. Filter Component (component/filter.tsx)

Komponen filter harus berada pada:

```text
component/filter.tsx
```

Gunakan default export.

### Standard Template

```tsx
import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import type { FilterParams } from "../utils";

interface FilterProps extends FilterParams {
  optionsFakultas: Array<{
    value: string;
    label: string;
  }>;
}

export default function Filter({ search, setSearch, handleSearch, params, setParams, optionsFakultas }: FilterProps) {
  return (
    <div className="row mb-2">
      <div className="col-12 col-md-2">
        <InputGroup>
          <InputGroupInput placeholder="Pencarian..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="secondary" onClick={handleSearch}>
              Cari
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className="col-12 col-md-3">
        <Combobox
          placeholder="Fakultas"
          options={optionsFakultas}
          value={params.id_fakultas || ""}
          onChange={(value) =>
            setParams((prev) => ({
              ...prev,
              id_fakultas: value,
            }))
          }
        />
      </div>
    </div>
  );
}
```

Catatan: Tipe options pada contoh hanya ilustrasi. Periksa implementasi `Combobox` dan `useSelectOptions` untuk memastikan tipe yang benar.

### Rules

1. Gunakan `FilterParams` dari `utils.ts`.
2. Jangan membuat state lokal untuk `params`.
3. Jangan membuat state lokal untuk `search`.
4. Gunakan props dari halaman list.
5. Gunakan `Combobox` untuk pilihan filter.
6. Gunakan `InputGroup` untuk pencarian.
7. Gunakan layout `row` dan `col-*`.
8. Gunakan placeholder yang sesuai dengan filter.
9. Tambahkan filter berdasarkan kebutuhan user.
10. Jangan menampilkan filter yang tidak diperlukan.
11. Jangan membuat request API langsung dari komponen filter jika options dapat disediakan oleh halaman list.
12. Jangan mengubah parameter filter lainnya ketika satu filter berubah.

## 7. Search Implementation

Search menggunakan `InputGroup`.

### Standard Template

```tsx
<InputGroup>
  <InputGroupInput placeholder="Pencarian..." value={search} onChange={(e) => setSearch(e.target.value)} />
  <InputGroupAddon align="inline-end">
    <InputGroupButton variant="secondary" onClick={handleSearch}>
      Cari
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

### Search Rules

1. Gunakan state `search` untuk menyimpan input pencarian sementara.
2. Gunakan `setSearch` ketika input berubah.
3. Search diterapkan setelah tombol Cari diklik.
4. Jangan langsung memperbarui parameter API ketika user mengetik.
5. Gunakan `handleSearch` untuk menerapkan pencarian.
6. Search tidak boleh menghapus parameter filter lainnya.
7. Jangan membuat parameter `search` jika endpoint tidak mendukung pencarian.

### Search Handler

```tsx
const handleSearch = () => {
  setParams((prev) => ({
    ...prev,
    search,
  }));
};
```

## 8. Combobox Filter

Gunakan:

```tsx
import Combobox from "@/components/forms/combobox";
```

### Standard Template

```tsx
<Combobox
  placeholder="Fakultas"
  options={optionsFakultas}
  value={params.id_fakultas || ""}
  onChange={(value) =>
    setParams((prev) => ({
      ...prev,
      id_fakultas: value,
    }))
  }
/>
```

### Rules

1. Gunakan `options` dari data yang sudah tersedia.
2. Gunakan `value` dari parameter yang sesuai.
3. Gunakan `onChange` untuk memperbarui parameter.
4. Gunakan callback `prev` pada `setParams`.
5. Pertahankan seluruh parameter lainnya.
6. Gunakan `|| ""` jika sesuai dengan tipe value.
7. Sesuaikan placeholder dengan nama filter.
8. Jangan mengarang nama properti options.

## 9. Dynamic Filter Options

Jika filter membutuhkan data dari API, gunakan custom hooks yang sudah tersedia.

Contoh data options:

- Periode.
- Fakultas.
- Program studi.
- Kategori.
- Tingkat pendidikan.
- Jenis aktivitas.
- Status.
- Tahun akademik.

### Rules

1. Periksa terlebih dahulu bagaimana project mengambil options.
2. Gunakan `useGetQueryDetail` jika sesuai pola project.
3. Gunakan `useSelectOptions` untuk mengubah data API menjadi options Combobox.
4. Jangan membuat options secara manual jika data tersedia dari API.
5. Ambil options pada halaman list jika sesuai pola existing.
6. Kirim options ke komponen filter melalui props.
7. Gunakan tipe data sesuai response API.
8. Jangan membuat request tambahan yang tidak diperlukan.
9. Jika options tidak dibutuhkan, jangan membuat request options.

### Example

```tsx
const optionsFakultas = useSelectOptions(contentOptions?.fakultas ?? [], "id", "nama");
```

Kirim ke komponen:

```tsx
<Filter
  search={search}
  setSearch={setSearch}
  handleSearch={handleSearch}
  params={params}
  setParams={setParams}
  optionsFakultas={optionsFakultas}
/>
```

## 10. Filter State Management (index.tsx)

State filter wajib dikelola pada halaman list.

### Standard Template

```tsx
import { lazy, useState } from "react";
import { BoneSuspense } from "boneyard-js/react";
import { defaultParams, type Params } from "./utils";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
  const [search, setSearch] = useState<string>("");
  const [params, setParams] = useState<Params>(defaultParams);

  const handleSearch = () => {
    setParams((prev) => ({
      ...prev,
      search,
    }));
  };

  return (
    <CardTable
      params={params}
      searchNode={
        <BoneSuspense name="module_filter">
          <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
        </BoneSuspense>
      }
    />
  );
}
```

### Rules

1. Gunakan `useState` dari React.
2. Gunakan `defaultParams` dan `Params` dari `utils.ts`.
3. Definisikan state di halaman list.
4. Jangan memindahkan state filter ke komponen Filter.
5. Gunakan `lazy` untuk import komponen filter.
6. Gunakan `BoneSuspense` untuk loading fallback.
7. Gunakan `searchNode` pada `CardTable`.
8. Kirim `params` ke `CardTable`.
9. Kirim seluruh props yang dibutuhkan komponen Filter.
10. Jangan mengubah kolom tabel yang tidak berkaitan dengan filter.

## 11. Lazy Loading and BoneSuspense

Komponen filter harus menggunakan lazy loading.

### Lazy Import

```tsx
const Filter = lazy(() => import("./component/filter"));
```

### BoneSuspense

```tsx
<BoneSuspense name="module_filter">
  <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
</BoneSuspense>
```

### Rules

1. Gunakan `React.lazy` melalui named import `lazy`.
2. Jangan mengimpor Filter secara langsung jika menggunakan pola lazy loading.
3. Gunakan `BoneSuspense`.
4. Nama Skeleton harus mengikuti nama modul.
5. Jangan membuat fallback baru jika `BoneSuspense` sudah tersedia.

## 12. CardTable Integration

Pastikan komponen `CardTable` menerima parameter filter.

### Standard

```tsx
<CardTable
  title="Nama Modul"
  endpoint={endpoint}
  columns={columns}
  params={params}
  searchNode={
    <BoneSuspense name="module_filter">
      <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
    </BoneSuspense>
  }
/>
```

### Rules

1. Gunakan prop `params` untuk mengirim parameter filter.
2. Gunakan prop `searchNode` untuk menampilkan komponen filter.
3. Pastikan `CardTable` menggunakan params untuk request API.
4. Periksa implementasi internal `CardTable` jika diperlukan.
5. Jangan mengubah implementasi `CardTable` tanpa kebutuhan.
6. Jangan mengarang props baru yang belum didukung `CardTable`.
7. Jika mekanisme params berbeda pada versi project, ikuti implementasi aktual.

## 13. Filter Behavior

Perilaku masing-masing filter:

| Filter   | Perilaku                                |
| -------- | --------------------------------------- |
| Search   | Diterapkan setelah tombol Cari diklik   |
| Combobox | Memperbarui params secara langsung      |
| Select   | Memperbarui params secara langsung      |
| Periode  | Memperbarui params sesuai parameter API |
| Checkbox | Memperbarui params sesuai parameter API |

### Important Rules

Search tidak boleh menghapus filter yang sudah dipilih.

Filter tidak boleh menghapus nilai search.

Perubahan satu filter tidak boleh menghapus filter lainnya.

Selalu gunakan:

```tsx
setParams((prev) => ({
  ...prev,
  nama_parameter: value,
}));
```

Jangan menggunakan:

```tsx
setParams({
  nama_parameter: value,
});
```

karena dapat menghilangkan parameter lainnya.

## 14. Filter Layout

Gunakan layout berikut:

```tsx
<div className="row mb-2">
  <div className="col-12 col-md-2">{/* Search */}</div>

  <div className="col-12 col-md-3">{/* Filter pertama */}</div>

  <div className="col-12 col-md-3">{/* Filter kedua */}</div>
</div>
```

### Rules

1. Gunakan `row mb-2` sebagai wrapper.
2. Gunakan `col-12 col-md-*` untuk setiap filter.
3. Search biasanya menggunakan `col-md-2`.
4. Combobox biasanya menggunakan `col-md-3`.
5. Sesuaikan lebar berdasarkan jumlah filter.
6. Jangan memaksakan lebar jika jumlah filter banyak.
7. Pertahankan konsistensi layout existing project.

## 15. Workflow

Setiap kali diminta membuat filter, lakukan langkah berikut.

### Step 1 — Analyze

Periksa halaman list dan identifikasi:

- Endpoint.
- Parameter API.
- Search support.
- Filter yang diperlukan.
- Options yang tersedia.
- Struktur `CardTable`.
- Implementasi komponen Combobox.

### Step 2 — Define Parameters

Tambahkan:

- `defaultParams`
- `Params`
- `FilterParams`

pada `utils.ts`.

Jangan menghapus konfigurasi existing.

### Step 3 — Create Component

Buat:

```text
component/filter.tsx
```

Implementasikan search dan filter sesuai kebutuhan.

### Step 4 — Integrate State

Tambahkan state pada `index.tsx`:

```tsx
const [search, setSearch] = useState<string>("");
const [params, setParams] = useState<Params>(defaultParams);

const handleSearch = () => {
  setParams((prev) => ({
    ...prev,
    search,
  }));
};
```

### Step 5 — Integrate Lazy Loading

Gunakan:

```tsx
const Filter = lazy(() => import("./component/filter"));
```

dan `BoneSuspense`.

### Step 6 — Integrate CardTable

Pastikan `params` dan `searchNode` sudah diteruskan ke `CardTable`.

### Step 7 — Verify

Periksa:

- Search berfungsi.
- Combobox berfungsi.
- Filter mempertahankan parameter lainnya.
- Search mempertahankan filter yang sudah dipilih.
- Parameter sesuai kontrak API.
- Options berasal dari sumber yang benar.
- TypeScript tidak menghasilkan error.
- Tidak ada fitur existing yang rusak.

## 16. Coding Standards

1. Gunakan TypeScript strict.
2. Hindari penggunaan `any`.
3. Gunakan interface/type yang sudah tersedia.
4. Gunakan custom hooks existing.
5. Jangan membuat HTTP request manual jika sudah tersedia custom hooks.
6. Gunakan named imports.
7. Ikuti formatting Prettier project.
8. Jangan mengubah arsitektur existing.
9. Jangan mengarang parameter API.
10. Jangan menghapus konfigurasi existing.
11. Jangan membuat komponen baru jika komponen yang dibutuhkan sudah tersedia.
12. Jangan mengubah fitur lain yang tidak berkaitan dengan filter.

## 17. Expected Output

Setiap implementasi filter harus menghasilkan:

```text
module-name/
├── index.tsx
├── utils.ts
└── component/
    └── filter.tsx
```

Jika modul sudah tersedia, modifikasi file yang diperlukan tanpa membuat ulang file yang sudah ada.

Setelah selesai, berikan ringkasan:

1. File yang dibuat.
2. File yang dimodifikasi.
3. Parameter filter yang ditambahkan.
4. Options yang digunakan.
5. Hasil pemeriksaan TypeScript/build.

Jangan mengklaim build berhasil jika belum menjalankannya.

## 18. Usage Examples

### Example 1 — Search Only

```text
/generate-filter-form

Tambahkan search pada halaman list perguruan tinggi luar.

Search berdasarkan:
- kode
- nama
- nama_singkat
```

### Example 2 — Search and Combobox

```text
/generate-filter-form

Tambahkan filter pada halaman list mahasiswa.

Filter:
- Search NIM dan nama mahasiswa.
- Periode.
- Fakultas.
- Program studi.
```

### Example 3 — Multiple Filters

```text
/generate-filter-form

Tambahkan filter pada halaman list aktivitas mahasiswa.

Filter:
- Search.
- Periode.
- Jenis aktivitas.
- Status.
- Program studi.
```

### Example 4 — Modify Existing Filter

```text
/generate-filter-form

Tambahkan filter fakultas dan program studi
pada halaman list yang sudah memiliki filter periode.

Pertahankan seluruh filter existing.
```

### Example 5 — Without Search

```text
/generate-filter-form

Tambahkan filter pada halaman list kurikulum.

Filter:
- Tahun kurikulum.
- Program studi.

Tidak membutuhkan search.
```

## Final Requirements

- Skill ini hanya bertanggung jawab terhadap fitur filter.
- Jangan membuat CRUD baru.
- Jangan mengubah form create atau edit.
- Jangan mengubah konfigurasi tabel yang tidak berkaitan dengan filter.
- Jangan mengubah endpoint.
- Jangan mengarang parameter API.
- Ikuti pola implementasi project.
- Implementasikan langsung pada source code, bukan hanya memberikan contoh kode.
