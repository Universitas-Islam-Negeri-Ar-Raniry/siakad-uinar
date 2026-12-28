import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type Props = {
   children: ReactNode;
   className?: string;
};

export function PageTransition({ children, className }: Props) {
   const shouldReduceMotion = useReducedMotion();

   return (
      <motion.div
         className={className ?? "min-w-0"}
         initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.35, ease: "easeOut" }}
      >
         {children}
      </motion.div>
   );
}
