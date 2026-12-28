import { CloudSync, HouseIcon, KeyRound, Users } from "lucide-react";

export type NavItem = {
   title: string;
   url: string;
   icon?: React.ReactNode;
   isActive?: boolean;
   items?: Array<NavItem>;
};

export const navMainItems: Array<NavItem> = [
   {
      title: "beranda",
      url: "/beranda",
      icon: <HouseIcon />,
      isActive: true,
   },
   {
      title: "pengguna",
      url: "/pengguna",
      icon: <Users />,
      isActive: true,
   },
   {
      title: "Aplikasi Internal",
      url: "/aplikasi-internal",
      icon: <KeyRound />,
      isActive: true,
   },
   {
      title: "Sinkronisasi Data",
      url: "/sinkron-data",
      icon: <CloudSync />,
      isActive: true,
   },
];
