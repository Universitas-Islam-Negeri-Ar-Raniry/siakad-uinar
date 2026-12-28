import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpenIcon, MessageCircleIcon, RouteIcon } from "lucide-react";
import PageContainer from "@/components/layout/page-container";
import { site } from "@/lib/content/site";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { JENJANG } from "@/lib/types";
import { usePeriodeList } from "@/lib/api/periode";

interface Aksi {
   judul: string;
   deskripsi: string;
   icon: ReactNode;
   to?: string;
   href?: string;
   wizard?: boolean;
}

const aksi: Aksi[] = [
   { judul: "Konsultasi gratis", deskripsi: `Tanya langsung ke tim PMB via WhatsApp, ${site.jamLayanan}.`, icon: <MessageCircleIcon />, href: site.whatsapp.url },
   { judul: "Bantu pilih jalur", deskripsi: "Filter jalur berdasarkan jenjang, kategori peserta, dan bantuan.", icon: <RouteIcon />, wizard: true },
   { judul: "Panduan pendaftaran", deskripsi: "Ikuti lima langkah pendaftaran dari buat akun sampai finalisasi.", icon: <BookOpenIcon />, to: "/panduan" },
];

const kelas =
   "flex gap-4 rounded-2xl border bg-card p-5 transition hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Isi({ a }: { a: Aksi }) {
   return (
      <>
         <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary [&_svg]:size-5" aria-hidden>
            {a.icon}
         </span>
         <span>
            <span className="block font-semibold">{a.judul}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{a.deskripsi}</span>
         </span>
      </>
   );
}

export default function AksiCepat() {
   const navigate = useNavigate();
   const { data: periode = [] } = usePeriodeList();
   const [wizard, setWizard] = useState(false);
   const [jenjang, setJenjang] = useState("semua");
   const [kategori, setKategori] = useState("semua");
   const [bantuan, setBantuan] = useState("semua");

   const lanjut = () => {
      const params = new URLSearchParams();
      if (jenjang !== "semua") params.set("jenjang", jenjang);
      if (kategori !== "semua") {
         const cocok = periode.find((item) => item.jalur.nama.toLowerCase().includes(kategori));
         if (cocok) params.set("jalur", String(cocok.jalur.id));
      }
      if (bantuan === "kip") params.set("kip", "1");
      if (bantuan === "beasiswa") params.set("beasiswa", "1");
      setWizard(false);
      navigate(`/jalur-seleksi${params.size > 0 ? `?${params.toString()}` : ""}`);
   };

   return (
      <section className="py-14">
         <PageContainer className="grid gap-4 md:grid-cols-3">
            {aksi.map((a) =>
               a.href ? (
                  <a key={a.judul} href={a.href} target="_blank" rel="noopener noreferrer" className={kelas}>
                     <Isi a={a} />
                  </a>
               ) : a.wizard ? (
                  <button key={a.judul} type="button" className={`${kelas} w-full text-left`} onClick={() => setWizard(true)}>
                     <Isi a={a} />
                  </button>
               ) : (
                  <Link key={a.judul} to={a.to!} className={kelas}>
                     <Isi a={a} />
                  </Link>
               ),
            )}
         </PageContainer>
         <Dialog open={wizard} onOpenChange={setWizard}>
            <DialogContent>
               <DialogHeader>
                  <DialogTitle>Bantu pilih jalur</DialogTitle>
                  <DialogDescription>Pilih preferensi Anda untuk melihat jalur seleksi yang paling relevan.</DialogDescription>
               </DialogHeader>
               <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                     <Label>Jenjang</Label>
                     <Select value={jenjang} onValueChange={setJenjang}>
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                           <SelectItem value="semua">Semua jenjang</SelectItem>
                           {JENJANG.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
                  <div className="space-y-2">
                     <Label>Kategori jalur</Label>
                     <Select value={kategori} onValueChange={setKategori}>
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                           <SelectItem value="semua">Semua jalur</SelectItem>
                           <SelectItem value="nasional">Lulus seleksi nasional</SelectItem>
                           <SelectItem value="mandiri">Pendaftaran mandiri</SelectItem>
                        </SelectContent>
                     </Select>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                     <Label>Bantuan/KIP/beasiswa</Label>
                     <Select value={bantuan} onValueChange={setBantuan}>
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                           <SelectItem value="semua">Tidak ada preferensi</SelectItem>
                           <SelectItem value="kip">Membuka jalur KIP Kuliah</SelectItem>
                           <SelectItem value="beasiswa">Membuka beasiswa</SelectItem>
                        </SelectContent>
                     </Select>
                  </div>
               </div>
               <DialogFooter>
                  <Button variant="outline" onClick={() => setWizard(false)}>Batal</Button>
                  <Button onClick={lanjut}>Tampilkan jalur</Button>
               </DialogFooter>
            </DialogContent>
         </Dialog>
      </section>
   );
}
