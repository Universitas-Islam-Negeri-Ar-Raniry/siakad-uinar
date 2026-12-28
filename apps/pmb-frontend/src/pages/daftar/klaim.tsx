import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import WajibMasuk from "@/components/pendaftaran/wajib-masuk";
import KlaimNasional from "@/components/pendaftaran/klaim-nasional";

export default function KlaimPage() {
   return (
      <WajibMasuk>
         <PageHeader title="Klaim data peserta lulus nasional" description="Cocokkan data hasil seleksi nasional Anda, lalu lengkapi biodata untuk melanjutkan." />
         <PageContainer className="py-8">
            <KlaimNasional />
         </PageContainer>
      </WajibMasuk>
   );
}
