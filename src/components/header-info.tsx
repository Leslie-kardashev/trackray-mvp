
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";

const AppLogo = () => (
    <svg role="img" aria-label="Thonket Logo" className="w-auto h-8" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 70 L25 30 L40 70 L55 30 L70 70 L85 30 L95 40" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M10 65 L25 25 L40 65 L55 25 L70 65 L85 25 L95 35" stroke="hsl(var(--primary))" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

export function HeaderInfo() {
  const pathname = usePathname();

  let role: string | null = null;

  if (pathname.startsWith('/warehouse')) {
    if (pathname === '/warehouse/orders' || pathname === '/warehouse/inventory') {
      role = "Warehouse Agent";
    } else {
      role = "Warehouse Supervisor";
    }
  }

  return (
    <Link
      href="#"
      className="flex items-center gap-2 text-lg font-semibold md:text-base text-foreground"
    >
      <AppLogo />
      <div className="flex items-baseline gap-2">
        <span className="font-headline text-xl font-bold tracking-tighter">Thonket</span>
        {role && <Badge variant="secondary">{role}</Badge>}
      </div>
    </Link>
  );
}
