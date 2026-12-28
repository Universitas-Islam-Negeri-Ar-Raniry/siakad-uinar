import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import PageContainer from "@/components/layout/page-container";
import SectionHeading from "@/components/section-heading";
import FaqList from "@/components/faq-list";
import { faq } from "@/lib/content/faq";

export default function FaqRingkas() {
   return (
      <section className="bg-muted/40 py-14">
         <PageContainer className="max-w-3xl">
            <SectionHeading
               title="Pertanyaan yang sering diajukan"
               action={
                  <Button asChild variant="link" className="px-0">
                     <Link to="/faq">Lihat semua FAQ</Link>
                  </Button>
               }
            />
            <FaqList items={faq.slice(0, 5)} />
         </PageContainer>
      </section>
   );
}
