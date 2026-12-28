import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import FaqList from "@/components/faq-list";
import { faq } from "@/lib/content/faq";
import { site } from "@/lib/content/site";

export default function FaqPage() {
   return (
      <>
         <PageHeader title="Pertanyaan yang sering diajukan" description="Jawaban singkat seputar pendaftaran mahasiswa baru." />
         <PageContainer className="max-w-3xl space-y-6 py-10">
            <FaqList items={faq} />
            <p className="text-sm text-muted-foreground">
               Pertanyaanmu belum terjawab?{" "}
               <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                  Hubungi tim PMB via WhatsApp
               </a>
               .
            </p>
         </PageContainer>
      </>
   );
}
