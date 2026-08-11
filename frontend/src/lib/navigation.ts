export interface NavItem {
  label: string;
  href: string;
  description: string;
}

// Single source of truth for the sidebar links and the header title/subtitle
// shown for the active route.
export const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    description: "Overview of loan applications and portfolio health",
  },
  {
    label: "Loans",
    href: "/loans",
    description: "Browse, search and filter all loan applications",
  },
  {
    label: "Customers",
    href: "/customers",
    description: "Customer summary derived from loan activity",
  },
  {
    label: "Reports",
    href: "/reports",
    description: "Portfolio-wide application and disbursement metrics",
  },
  {
    label: "Settings",
    href: "/settings",
    description: "Manage your profile and preferences",
  },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
