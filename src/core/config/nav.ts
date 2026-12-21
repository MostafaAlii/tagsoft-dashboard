import {
  Boxes,
  LayoutDashboard,
  Settings,
  ShoppingCart,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavChild = {
  labelKey: string;
  path?: string;
  icon?: LucideIcon;
  badge?: number;
  dot?: string;
  children?: NavChild[];
};

export type NavItem = {
  labelKey: string;
  icon: LucideIcon;
  path?: string;
  badge?: number;
  children?: NavChild[];
};

export type NavSection = { labelKey: string; items: NavItem[] };

export const navSections: NavSection[] = [
  {
    labelKey: "sections.operations",
    items: [
      { labelKey: "nav.dashboard", icon: LayoutDashboard, path: "/" },
      {
        labelKey: "nav.sales",
        icon: ShoppingCart,
        badge: 3,
        children: [
          { labelKey: "nav.invoices", path: "/sales/invoices", dot: "#2A3FD1" },
          { labelKey: "nav.salesList", path: "/sales", dot: "#22C55E" },
          { labelKey: "nav.returns", path: "/sales/returns", dot: "#F59E0B" },
        ],
      },
      {
        labelKey: "nav.inventory",
        icon: Boxes,
        children: [
          { labelKey: "nav.stock", path: "/inventory", dot: "#2A3FD1" },
          {
            labelKey: "nav.transfers",
            path: "/inventory/transfers",
            dot: "#8B5CF6",
          },
        ],
      },
      { labelKey: "nav.collections", icon: Wallet, path: "/collections" },
    ],
  },
  {
    labelKey: "sections.system",
    items: [
      { labelKey: "nav.users", icon: Users, path: "/users" },
      { labelKey: "nav.settings", icon: Settings, path: "/settings" },
    ],
  },
];
