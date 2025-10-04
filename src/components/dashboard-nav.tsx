
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Package, Boxes, BarChart3, ClipboardList } from "lucide-react";

export function DashboardNav() {
  const pathname = usePathname();
  const isActive = (path: string) => pathname.startsWith(path);

  const isAgentView = pathname.startsWith("/warehouse/agent-view") || pathname.startsWith("/warehouse/inventory-agent");

  const supervisorNavItems = [
    { href: "/warehouse", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/warehouse/orders", label: "Orders", icon: Package },
    { href: "/warehouse/inventory", label: "Inventory", icon: Boxes },
    { href: "/warehouse/reports", label: "Reports", icon: BarChart3 },
  ];

  const agentNavItems = [
    { href: "/warehouse/agent-view", label: "Task Board", icon: ClipboardList, exact: true },
    { href: "/warehouse/inventory-agent", label: "Inventory", icon: Boxes },
  ];

  const navItems = isAgentView ? agentNavItems : supervisorNavItems;

  return (
    <>
      {navItems.map((item, index) => (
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
