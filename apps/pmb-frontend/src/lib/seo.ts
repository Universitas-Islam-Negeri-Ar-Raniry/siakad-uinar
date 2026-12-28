export function setPageSeo(title: string, description: string) {
   document.title = title;
   setMeta('meta[property="og:title"]', "property", "og:title", title);
   setMeta('meta[property="og:description"]', "property", "og:description", description);
   setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary");
   setMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
   setMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
   let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
   if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.append(meta);
   }
   meta.content = description;
}

function setMeta(selector: string, attribute: "name" | "property", key: string, content: string) {
   let meta = document.querySelector<HTMLMetaElement>(selector);
   if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute(attribute, key);
      document.head.append(meta);
   }
   meta.content = content;
}

export function seoUntukPath(pathname: string): { title: string; description: string } {
   if (pathname === "/") return { title: "PMB UIN Ar-Raniry", description: "Portal penerimaan mahasiswa baru UIN Ar-Raniry Banda Aceh." };
   if (pathname.startsWith("/program-studi")) return { title: "Program Studi | PMB UIN Ar-Raniry", description: "Informasi program studi, fakultas, jenjang, akreditasi, dan prospek karier." };
   if (pathname.startsWith("/jalur-seleksi")) return { title: "Jalur Seleksi | PMB UIN Ar-Raniry", description: "Jadwal, syarat, biaya formulir, dan jalur seleksi penerimaan mahasiswa baru." };
   if (pathname.startsWith("/pengumuman")) return { title: "Pengumuman | PMB UIN Ar-Raniry", description: "Pengumuman resmi dan terbaru seputar penerimaan mahasiswa baru." };
   if (pathname.startsWith("/panduan")) return { title: "Panduan Pendaftaran | PMB UIN Ar-Raniry", description: "Panduan lengkap alur pendaftaran, finalisasi, dan daftar ulang." };
   if (pathname.startsWith("/faq")) return { title: "FAQ | PMB UIN Ar-Raniry", description: "Pertanyaan umum seputar penerimaan mahasiswa baru." };
   if (pathname.startsWith("/daftar")) return { title: "Pendaftaran Saya | PMB UIN Ar-Raniry", description: "Kelola biodata, berkas, pilihan program studi, pembayaran, dan hasil pendaftaran." };
   if (pathname.startsWith("/akun")) return { title: "Pengaturan Akun | PMB UIN Ar-Raniry", description: "Kelola informasi akun dan kata sandi pendaftar." };
   if (pathname.startsWith("/notifikasi")) return { title: "Notifikasi | PMB UIN Ar-Raniry", description: "Riwayat notifikasi penting proses penerimaan mahasiswa baru." };
   if (pathname.startsWith("/masuk")) return { title: "Masuk | PMB UIN Ar-Raniry", description: "Masuk ke portal pendaftaran mahasiswa baru." };
   if (pathname.startsWith("/buat-akun")) return { title: "Buat Akun | PMB UIN Ar-Raniry", description: "Buat akun untuk mengikuti penerimaan mahasiswa baru." };
   return { title: "PMB UIN Ar-Raniry", description: "Portal penerimaan mahasiswa baru UIN Ar-Raniry Banda Aceh." };
}
