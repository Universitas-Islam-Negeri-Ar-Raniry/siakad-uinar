import { useRef, useState, type FocusEvent, type FormEvent } from "react";

type Kontrol = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Pesan validasi bawaan browser dalam bahasa Indonesia. */
export function pesanValidasi(el: Kontrol): string | null {
   const v = el.validity;
   if (v.valid) return null;
   if (v.valueMissing) return el instanceof HTMLSelectElement ? "Wajib dipilih." : "Wajib diisi.";
   if (v.customError) return el.validationMessage;
   if (v.typeMismatch) return el.type === "email" ? "Format email tidak valid." : "Format tidak sesuai.";
   if (v.patternMismatch) return "Format tidak sesuai.";
   if (v.rangeUnderflow || v.rangeOverflow) {
      const { min, max } = el as HTMLInputElement;
      return min && max ? `Isi antara ${min} dan ${max}.` : "Nilai di luar batas.";
   }
   if (v.badInput) return "Isian tidak valid.";
   return el.validationMessage;
}

/** Apakah `el` field tidak valid pertama di formnya (yang perlu difokuskan). */
function pertamaTidakValid(el: Kontrol) {
   return el.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === el;
}

/**
 * Menampilkan pesan validasi di bawah field (bukan gelembung browser).
 * Muncul saat simpan ditekan atau field ditinggalkan, diperbarui saat diketik.
 */
export function useValidasi() {
   const [pesan, setPesan] = useState<string | null>(null);
   const periksa = (el: Kontrol) => setPesan(pesanValidasi(el));

   return {
      pesan,
      onInvalid: (e: FormEvent<Kontrol>) => {
         const el = e.currentTarget;
         e.preventDefault();
         periksa(el);
         // Gelembung browser dimatikan, jadi field tidak valid pertama difokuskan sendiri.
         if (pertamaTidakValid(el)) el.focus();
      },
      onBlur: (e: FocusEvent<Kontrol>) => periksa(e.currentTarget),
      onInput: (e: FormEvent<Kontrol>) => {
         if (pesan) periksa(e.currentTarget);
      },
   };
}

/**
 * Validasi wajib untuk kontrol berbasis tombol (Select, combobox). Nilainya dikirim lewat input
 * pendamping yang tersembunyi; saat input itu ditolak browser, tombol pemicunya yang difokuskan.
 */
export function useWajibPilih(wajib: boolean | undefined, terisi: boolean) {
   const [disentuh, setDisentuh] = useState(false);
   const pemicu = useRef<HTMLButtonElement>(null);

   return {
      pemicu,
      pesan: wajib && !terisi && disentuh ? "Wajib dipilih." : null,
      sentuh: () => setDisentuh(true),
      onInvalid: (e: FormEvent<HTMLInputElement>) => {
         e.preventDefault();
         setDisentuh(true);
         if (pertamaTidakValid(e.currentTarget)) pemicu.current?.focus();
      },
   };
}
