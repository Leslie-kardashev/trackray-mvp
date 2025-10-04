
import { SalesCustomerManager } from "@/components/sales-customer-manager";
import { SalesOrderManager } from "@/components/sales-order-manager";
import { SalesOverview } from "@/components/sales-overview";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, ShoppingCart, BarChart } from 'lucide-react';

export default function SalesDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline font-bold">Sales Hub</h1>
        <p className="text-muted-foreground">
          Onboard customers, create orders, and track your sales performance.
        </p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview"><BarChart className="mr-2"/>Overview</TabsTrigger>
          <TabsTrigger value="customers"><Users className="mr-2"/>Customer Management</TabsTrigger>
          <TabsTrigger value="orders"><ShoppingCart className="mr-2"/>Order Management</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <SalesOverview />
        </TabsContent>
        <TabsContent value="customers">
          <SalesCustomerManager />
        </TabsContent>
        <TabsContent value="orders">
          <SalesOrderManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}
