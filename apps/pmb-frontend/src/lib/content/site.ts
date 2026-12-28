export const site = {
   nama: "PMB UIN Ar-Raniry",
   institusi: "UIN Ar-Raniry Banda Aceh",
   tagline: "Penerimaan Mahasiswa Baru",
   whatsapp: { label: "+62 812-9070-9010", url: "https://wa.me/6281290709010" },
   email: "admisi@ar-raniry.ac.id",
   alamat: "Jl. Syaikh Abdul Rauf, Kopelma Darussalam, Banda Aceh",
   instagram: { label: "@admisiuinar", url: "https://www.instagram.com/admisiuinar" },
   jamLayanan: "Senin–Jumat, 09.00–15.30 WIB",
} as const;

export interface NavLink {
   label: string;
   to: string;
}

export const nav: NavLink[] = [
   { label: "Beranda", to: "/" },
   { label: "Program Studi", to: "/program-studi" },
   { label: "Jalur", to: "/jalur-seleksi" },
];

export const navLainnya: NavLink[] = [
   { label: "Pengumuman", to: "/pengumuman" },
   { label: "FAQ", to: "/faq" },
   { label: "Panduan", to: "/panduan" },
];
