import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Tabs as TabsPrimitive } from "radix-ui";

type TabsOrientation = "horizontal" | "vertical";

const TabsOrientationContext = React.createContext<TabsOrientation>("horizontal");

function Tabs({ className, orientation = "horizontal", ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
   return (
      <TabsOrientationContext.Provider value={orientation}>
         <TabsPrimitive.Root
            data-slot="tabs"
            data-orientation={orientation}
            orientation={orientation}
            className={cn("group/tabs flex gap-2", orientation === "horizontal" ? "flex-col" : "flex-row max-lg:flex-col", className)}
            {...props}
         />
      </TabsOrientationContext.Provider>
   );
}

const TabsListVariants = cva(
   "group/tabs-list inline-flex w-fit items-center justify-center p-1 text-muted-foreground data-[variant=line]:rounded-none",
   {
      variants: {
         variant: {
            default: "bg-muted",
            line: "gap-1 bg-transparent",
         },
      },
      defaultVariants: {
         variant: "default",
      },
   },
);

// Di layar kecil menu vertikal menjadi baris di atas isi; menu yang lebih lebar dari layar bisa digeser.
function TabsList({
   className,
   variant = "default",
   ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof TabsListVariants>) {
   const orientation = React.useContext(TabsOrientationContext);

   return (
      <TabsPrimitive.List
         data-slot="tabs-list"
         data-variant={variant}
         className={cn(
            TabsListVariants({ variant }),
            "max-w-full justify-start overflow-x-auto",
            orientation === "vertical" ? "h-fit flex-col rounded-2xl max-lg:w-full max-lg:flex-row" : "h-9 flex-row rounded-full",
            className,
         )}
         {...props}
      />
   );
}

function TabsTrigger({ className, onClick, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
   const orientation = React.useContext(TabsOrientationContext);

   return (
      <TabsPrimitive.Trigger
         data-slot="tabs-trigger"
         className={cn(
            "relative inline-flex h-[calc(100%-1px)] flex-1 items-center gap-2 border border-transparent! text-sm font-medium whitespace-nowrap text-foreground/60 transition-all hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
            orientation === "vertical"
               ? "w-full justify-start rounded-2xl px-3 py-1.5 max-lg:w-auto max-lg:flex-none after:inset-y-0 after:-right-1 after:w-0.5"
               : "justify-center rounded-full px-3 py-1 after:inset-x-0 after:-bottom-1.25 after:h-0.5",
            "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:aria-selected:bg-transparent dark:group-data-[variant=line]/tabs-list:aria-selected:border-transparent dark:group-data-[variant=line]/tabs-list:aria-selected:bg-transparent",
            "aria-selected:bg-background aria-selected:text-foreground dark:aria-selected:border-input dark:aria-selected:bg-input/30 dark:aria-selected:text-foreground",
            "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-[variant=line]/tabs-list:aria-selected:after:opacity-100",
            className,
         )}
         onClick={(event) => {
            event.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
            onClick?.(event);
         }}
         {...props}
      />
   );
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
   const orientation = React.useContext(TabsOrientationContext);

   return (
      <TabsPrimitive.Content
         data-slot="tabs-content"
         className={cn("min-w-0 flex-1 text-sm outline-none", orientation === "vertical" && "max-lg:px-0", className)}
         {...props}
      />
   );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, TabsListVariants };
