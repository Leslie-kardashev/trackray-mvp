
import { WarehouseInventory } from "@/components/warehouse-inventory";
import { WarehousePickups } from "@/components/warehouse-pickups";

export default function WarehouseAgentViewPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline font-bold">Agent Task Board</h1>
        <p className="text-muted-foreground">
          Your active tasks for inventory management and order dispatch.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1">
            <WarehousePickups />
        </div>
        <div className="lg:col-span-2">
            <WarehouseInventory />
        </div>
      </div>
    </div>
  );
}
