"use client";

import { useEffect, useState, use } from "react";

type Bone = readonly [number, number, number, number, number | string | boolean] | (number | string | boolean)[];

type Breakpoint = {
   name: string;
   viewportWidth: number;
   width: number;
   height: number;
   bones: readonly Bone[];
};

export type BonesJSON = {
   breakpoints: Record<string, Breakpoint>;
};

type Props = {
   bones: BonesJSON | { name: string; root: unknown } | Promise<{ default: BonesJSON | { name: string; root: unknown } }>;
   className?: string;
};

function getBestBreakpoint(breakpoints: Record<string, Breakpoint>, width: number) {
   const sorted = Object.keys(breakpoints)
      .map(Number)
      .sort((a, b) => a - b);

   let selected = sorted[0];

   for (const bp of sorted) {
      if (width >= bp) {
         selected = bp;
      }
   }

   return breakpoints[selected];
}

export default function AutoBones({ bones, className }: Readonly<Props>) {
   const [breakpoint, setBreakpoint] = useState<Breakpoint | null>(null);

   const resolvedBones = "then" in bones ? use(bones).default : bones;

   useEffect(() => {
      function updateBreakpoint() {
         const width = window.innerWidth;

         const selected = "breakpoints" in resolvedBones ? getBestBreakpoint(resolvedBones.breakpoints, width) : null;

         setBreakpoint(selected);
      }

      updateBreakpoint();

      window.addEventListener("resize", updateBreakpoint);

      return () => window.removeEventListener("resize", updateBreakpoint);
   }, [resolvedBones]);

   if (!breakpoint) return null;

   return (
      <div
         className={className}
         style={{
            position: "relative",
            width: "100%",
            height: breakpoint.height,
         }}
      >
         {breakpoint.bones.map((bone, index) => {
            const [x, y, w, h, radius] = bone;
            const radiusValue = typeof radius === "boolean" ? (radius ? "50%" : undefined) : radius;

            return (
               <div
                  key={index}
                  style={{
                     position: "absolute",
                     left: `${x}%`,
                     top: `${y}px`,
                     width: `${w}%`,
                     height: `${h}px`,
                     borderRadius: radiusValue,
                     background: "linear-gradient(90deg,#eee,#f5f5f5,#eee)",
                     backgroundSize: "200% 100%",
                     animation: "skeleton-loading 1.4s infinite",
                  }}
               />
            );
         })}

         <style>
            {`
               @keyframes skeleton-loading {
                  0% {
                     background-position: 200% 0;
                  }
                  100% {
                     background-position: -200% 0;
                  }
               }
            `}
         </style>
      </div>
   );
}
