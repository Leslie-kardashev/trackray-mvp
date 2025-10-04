
import { UserMenu } from "@/components/user-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Menu, Truck } from "lucide-react";
import Link from "next/link";
import { DashboardNav } from "@/components/dashboard-nav";

const AppLogo = () => (
    <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-primary text-primary-foreground">
        <Truck className="h-6 w-6" />
    </div>
);

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 z-50">
        <nav className="hidden font-medium md:flex md:flex-row md:items-center md:justify-between md:gap-5 lg:gap-8 text-sm w-full">
          <div className="flex items-center gap-5 lg:gap-8">
            <Link
              href="/sales"
              className="flex items-center gap-4 font-semibold text-foreground"
            >
              <AppLogo />
              <div className="flex items-center gap-2">
                <span className="font-headline text-xl font-bold tracking-tighter">Thonket</span>
                <Badge variant="secondary">Supervisor Sales</Badge>
              </div>
            </Link>
            <DashboardNav />
          </div>
        </nav>
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 md:hidden"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <nav className="grid gap-6 text-lg font-medium">
              <Link
                href="#"
                className="flex items-center gap-4 text-lg font-semibold"
              >
                <AppLogo />
                <div className="flex items-center gap-2">
                    <span className="font-headline text-xl font-bold tracking-tighter">Thonket</span>
                    <Badge variant="secondary">Supervisor Sales</Badge>
                </div>
              </Link>
              <DashboardNav />
            </nav>
          </SheetContent>
        </Sheet>
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4 md:w-auto">
            <div className="ml-auto flex-1 sm:flex-initial">
                {/* Optional search bar can go here */}
            </div>
          <UserMenu />
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {children}
      </main>
    </div>
  );
}
