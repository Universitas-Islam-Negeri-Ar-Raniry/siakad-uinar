import type { ReactNode } from "react";
import PageContainer from "@/components/layout/page-container";

interface AuthLayoutProps {
   title: string;
   description?: string;
   children: ReactNode;
   footer?: ReactNode;
}

export default function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
   return (
      <PageContainer className="flex justify-center py-12 sm:py-16">
         <div className="w-full max-w-md">
            <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
               <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
               {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
               <div className="mt-6">{children}</div>
            </div>
            {footer && <div className="mt-4 text-center text-sm text-muted-foreground">{footer}</div>}
         </div>
      </PageContainer>
   );
}
