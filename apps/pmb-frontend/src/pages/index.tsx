import PanduanBanner from "@/components/beranda/panduan-banner";
import Hero from "@/components/beranda/hero";
import JalurRingkas from "@/components/beranda/jalur-ringkas";
import ProdiUnggulan from "@/components/beranda/prodi-unggulan";
import AksiCepat from "@/components/beranda/aksi-cepat";
import FaqRingkas from "@/components/beranda/faq-ringkas";
import PengumumanTerbaru from "@/components/beranda/pengumuman-terbaru";

export default function BerandaPage() {
   return (
      <>
         <PanduanBanner />
         <Hero />
         <JalurRingkas />
         <ProdiUnggulan />
         <AksiCepat />
         <FaqRingkas />
         <PengumumanTerbaru />
      </>
   );
}
