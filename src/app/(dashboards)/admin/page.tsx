
import { SalesOverview } from "@/components/sales-overview";
import { AdminComplaints } from "@/components/admin-complaints";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminSalesOverview } from "@/components/admin-sales-overview";
import { AdminAgentManager } from "@/components/admin-agent-manager";

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline font-bold">Supervisor Command Center</h1>
        <p className="text-muted-foreground">
          A top-level overview of all sales, agent and customer support operations.
        </p>
      </div>

      <AdminSalesOverview />

      <Tabs defaultValue="sales">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="sales">Sales & Customers</TabsTrigger>
          <TabsTrigger value="agents">Agent Management</TabsTrigger>
          <TabsTrigger value="complaints">Support Tickets</TabsTrigger>
        </TabsList>
        <TabsContent value="sales" className="mt-4">
            <SalesOverview />
        </TabsContent>
         <TabsContent value="agents" className="mt-4">
            <AdminAgentManager />
        </TabsContent>
        <TabsContent value="complaints" className="mt-4">
            <AdminComplaints />
        </TabsContent>
      </Tabs>
      
    </div>
  );
}
