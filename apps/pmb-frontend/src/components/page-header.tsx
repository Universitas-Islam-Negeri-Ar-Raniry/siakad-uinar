import type { ReactNode } from "react";
import PageContainer from "@/components/layout/page-container";

export default function PageHeader({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
   return (
      <section className="border-b bg-muted/40">
         <PageContainer className="py-10 sm:py-12">
            {children}
            <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h1>
            {description && <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p>}
         </PageContainer>
      </section>
   );
}
