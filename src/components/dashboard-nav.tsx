
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Users, ShoppingCart, Headset, Truck, Warehouse, Landmark, BarChart3, Settings } from "lucide-react";
import { useAuthRole } from "@/hooks/use-auth-role";

export function DashboardNav() {
  const pathname = usePathname();
  const role = useAuthRole();

  const isActive = (path: string, exact = false) => {
    return exact ? pathname === path : pathname.startsWith(path);
  };

  const salesNav = [
    { href: "/sales", label: "Overview", icon: BarChart3, exact: true },
    { href: "/sales/customers", label: "Customers", icon: Users },
    { href: "/sales/orders", label: "Orders", icon: ShoppingCart },
    { href: "/support", label: "Support", icon: Headset },
  ];
  
  const adminNav = [
    { href: "/admin", label: "Command Center", icon: LayoutDashboard, exact: true },
    { href: "/driver", label: "Drivers", icon: Truck },
    { href: "/warehouse", label: "Warehouse", icon: Warehouse },
    { href: "/customer", label: "Customers", icon: Users },
    { href: "/finance", label: "Finance", icon: Landmark },
    { href: "/settings", label: "Settings", icon: Settings },
  ]
  
  // Default to sales agent if role not determined yet
  const navItems = role === 'admin' ? adminNav : salesNav;

  return (
    <>
      {navItems.map((item, index) => (
        <Link
          key={index}
          href={item.href}
          className={cn(
            "transition-colors hover:text-foreground flex items-center gap-2",
            isActive(item.href, item.exact) ? "text-foreground font-semibold" : "text-muted-foreground"
          )}
        >
          <item.icon className="h-4 w-4" />
          {item.label}
        </Link>
      ))}
    </>
  );
}
