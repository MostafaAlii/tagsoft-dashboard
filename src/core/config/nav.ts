import {
  LayoutDashboard,
  ShoppingCart,
  Boxes,
  Wallet,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavChild = { labelKey: string; path: string };

export type NavItem = {
  labelKey: string;
  icon: LucideIcon;
  path?: string;
  children?: NavChild[];
};

export const navItems: NavItem[] = [
  { labelKey: "nav.dashboard", icon: LayoutDashboard, path: "/" },
  {
    labelKey: "nav.sales",
    icon: ShoppingCart,
    children: [
      { labelKey: "nav.invoices", path: "/sales/invoices" },
      { labelKey: "nav.salesList", path: "/sales" },
      { labelKey: "nav.returns", path: "/sales/returns" },
    ],
  },
  {
    labelKey: "nav.inventory",
    icon: Boxes,
    children: [
      { labelKey: "nav.stock", path: "/inventory" },
      { labelKey: "nav.transfers", path: "/inventory/transfers" },
    ],
  },
  { labelKey: "nav.collections", icon: Wallet, path: "/collections" },
  { labelKey: "nav.admin", icon: Settings, path: "/admin" },
];
