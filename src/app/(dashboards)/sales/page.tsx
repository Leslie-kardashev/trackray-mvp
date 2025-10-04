
import { SalesCustomerManager } from "@/components/sales-customer-manager";
import { SalesOrderManager } from "@/components/sales-order-manager";
import { SalesInventoryView } from "@/components/sales-inventory-view";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, ShoppingCart, Package } from 'lucide-react';

export default function SalesDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline font-bold">Sales Agent Dashboard</h1>
        <p className="text-muted-foreground">
          Onboard customers and create new orders.
        </p>
      </div>

      <Tabs defaultValue="orders" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="customers"><Users className="mr-2"/>Customer Management</TabsTrigger>
          <TabsTrigger value="orders"><ShoppingCart className="mr-2"/>Order Management</TabsTrigger>
          <TabsTrigger value="inventory"><Package className="mr-2"/>Inventory</TabsTrigger>
        </TabsList>
        <TabsContent value="customers">
          <SalesCustomerManager />
        </TabsContent>
        <TabsContent value="orders">
          <SalesOrderManager />
        </TabsContent>
        <TabsContent value="inventory">
          <SalesInventoryView />
        </TabsContent>
      </Tabs>
    </div>
  );
}
