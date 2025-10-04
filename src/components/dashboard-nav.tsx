
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Package, Boxes, BarChart3 } from "lucide-react";

export function DashboardNav() {
  const pathname = usePathname();
  const isActive = (path: string) => pathname.startsWith(path);

  // Agent is assumed to be on the /orders path directly.
  const isAgentView = pathname === "/warehouse/orders" || pathname === "/warehouse/inventory";

  const supervisorNavItems = [
    { href: "/warehouse", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/warehouse/orders", label: "Orders", icon: Package },
    { href: "/warehouse/inventory", label: "Inventory", icon: Boxes },
    { href: "/warehouse/reports", label: "Reports", icon: BarChart3 },
  ];

  const agentNavItems = [
    { href: "/warehouse/orders", label: "Orders", icon: Package },
    { href: "/warehouse/inventory", label: "Inventory", icon: Boxes },
  ];

  // Determine which set of navigation items to display
  const navItems = supervisorNavItems.some(item => item.href === pathname && item.exact) || pathname === '/warehouse/reports'
    ? supervisorNavItems
    : agentNavItems;

  const currentNavItems = (pathname.startsWith('/warehouse/reports') || pathname === '/warehouse') ? supervisorNavItems : agentNavItems;


  return (
    <>
      {currentNavItems.map((item, index) => (
        <Link
          key={index}
          href={item.href}
          className={cn(
            "transition-colors hover:text-foreground flex items-center gap-2",
            (item.exact ? pathname === item.href : isActive(item.href)) ? "text-foreground font-semibold" : "text-muted-foreground"
          )}
        >
          <item.icon className="h-4 w-4" />
          {item.label}
        </Link>
      ))}
    </>
  );
}
