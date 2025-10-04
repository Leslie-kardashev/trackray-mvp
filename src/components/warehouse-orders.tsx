

"use client";

import { useState, useEffect } from "react";
import { getOrders, updateOrderStatus, getDrivers, assignDriver } from "@/lib/data-service";
import { type Order, type Driver } from "@/lib/types";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "./ui/scroll-area";
import { Check, ListOrdered, Truck, Hourglass, ShieldCheck, AlertCircle, MoreHorizontal, UserPlus, Star } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog";
import { PicklistDialog } from "./picklist-dialog";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogClose,
    DialogFooter,
  } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/utils";

const formatCurrency = (amount: number) => {
    return `GHS ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const assignDriverSchema = z.object({
    driverId: z.string({ required_error: "Please select a driver." }),
});

function AssignDriverDialog({ order, drivers, onAssign, onOpenChange }: { order: Order; drivers: Driver[]; onAssign: () => void; onOpenChange: (open: boolean) => void; }) {
    const { toast } = useToast();
    const { control, handleSubmit, formState: { isSubmitting } } = useForm({
        resolver: zodResolver(assignDriverSchema)
    });

    const onSubmit = async (data: { driverId: string }) => {
        try {
            await assignDriver(order.id, data.driverId);
            toast({ title: "Driver Assigned", description: `Driver has been assigned to order ${order.id}.` });
            onAssign();
            onOpenChange(false);
        } catch (error) {
            toast({ variant: "destructive", title: "Assignment Failed", description: "Could not assign driver to the order." });
        }
    };
    
    const availableDrivers = drivers.filter(d => d.status === 'Available').sort((a, b) => b.competencyScore - a.competencyScore);

    return (
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Driver to Order {order.id}</DialogTitle>
          <DialogDescription>Select an available driver from the list below. Drivers are sorted by competency score.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
            {availableDrivers.length > 0 ? (
                <div className="py-4">
                     <Controller
                        name="driverId"
                        control={control}
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select an available driver" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableDrivers.map(driver => (
                                        <SelectItem key={driver.id} value={driver.id}>
                                            <div className="flex justify-between items-center w-full">
                                                <span>{driver.name} ({driver.vehicleType})</span>
                                                <div className="flex items-center gap-1 text-muted-foreground text-xs">
                                                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                                                    <span>{driver.competencyScore.toFixed(1)}%</span>
                                                </div>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    />
                </div>
            ) : (
                <p className="py-4 text-muted-foreground">No drivers are currently available.</p>
            )}
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="ghost">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={isSubmitting || availableDrivers.length === 0}>
                    {isSubmitting ? "Assigning..." : "Assign Driver"}
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    )
}

const getLatenessBadge = (pickupTime: string | undefined) => {
    if (!pickupTime) return null;
    const now = new Date();
    const scheduled = new Date(pickupTime);
    const diffMinutes = (scheduled.getTime() - now.getTime()) / 60000;
    
    if (diffMinutes < -30) {
        return <Badge variant="destructive">Late</Badge>;
    }
    if (diffMinutes < 15) {
        return <Badge variant="outline" className="text-yellow-600 border-yellow-500">Due</Badge>;
    }
    return <Badge variant="outline">On Time</Badge>;
}


function OrderTable({ orders, drivers, isLoading, onStatusChange, onReportDelay, onGeneratePicklist, onAssignDriver, currentTab }: { orders: Order[], drivers: Driver[], isLoading: boolean, onStatusChange: (orderId: string, newStatus: Order['status']) => void, onReportDelay: (orderId: string, driverName: string) => void, onGeneratePicklist: (order: Order) => void, onAssignDriver: (order: Order) => void, currentTab: string }) {
    if (isLoading) {
        return (
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Priority</TableHead>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Total Value</TableHead>
                        {currentTab === 'ready' && <><TableHead>Assigned Driver</TableHead><TableHead>Lateness</TableHead></>}
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                            {currentTab === 'ready' && <><TableCell><Skeleton className="h-4 w-24" /></TableCell><TableCell><Skeleton className="h-6 w-16" /></TableCell></>}
                            <TableCell className="text-right"><Skeleton className="h-8 w-32 ml-auto" /></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        )
    }
    
    if (orders.length === 0) {
        return <div className="text-center text-muted-foreground p-8">No orders in this category.</div>
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Priority</TableHead>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Total Value</TableHead>
                     {currentTab === 'ready' && <><TableHead>Assigned Driver</TableHead><TableHead>Lateness</TableHead></>}
                    <TableHead className="text-right">Action</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {orders.map((order, index) => (
                    <TableRow key={order.id}>
                        <TableCell className="font-bold text-center">{index + 1}</TableCell>
                        <TableCell className="font-mono">{order.id}</TableCell>
                        <TableCell>
                            <div className="font-medium">{order.customerName}</div>
                            <div className="text-xs text-muted-foreground">{order.destination.address}</div>
                        </TableCell>
                        <TableCell>
                            <ul className="list-disc list-inside">
                                {order.items.map(item => (
                                    <li key={item.name} className="text-xs">{item.quantity}x {item.name}</li>
                                ))}
                            </ul>
                        </TableCell>
                        <TableCell>{formatCurrency(order.orderValue || 0)}</TableCell>
                        {currentTab === 'ready' && (
                            <>
                             <TableCell>
                                <div className="font-medium">{order.driverName || 'N/A'}</div>
                                <div className="text-xs text-muted-foreground font-mono">{order.driverVehicleId}</div>
                            </TableCell>
                             <TableCell>
                                {getLatenessBadge(order.scheduledPickupTime)}
                             </TableCell>
                            </>
                        )}
                        <TableCell className="text-right">
                           {order.status === 'Pending' && (
                                <Button size="sm" onClick={() => onStatusChange(order.id, 'Confirmed')}>
                                    <ShieldCheck className="mr-2" /> Acknowledge & Start Packing
                                </Button>
                            )}
                            {order.status === 'Confirmed' && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <span className="sr-only">Open menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                         <DropdownMenuItem onClick={() => onGeneratePicklist(order)}>
                                            <ListOrdered className="mr-2" /> Generate Picklist
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => onAssignDriver(order)}>
                                            <UserPlus className="mr-2" /> Assign Driver
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}
                             {order.status === 'Ready for Dispatch' && (
                                 <AlertDialog>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => onStatusChange(order.id, 'Moving')}>
                                                <Truck className="mr-2" /> Mark as Dispatched
                                            </DropdownMenuItem>
                                            <AlertDialogTrigger asChild>
                                                <DropdownMenuItem className="text-destructive">
                                                     <AlertCircle className="mr-2" /> Report Delay
                                                </DropdownMenuItem>
                                            </AlertDialogTrigger>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    <AlertDialogContent>
                                       <AlertDialogHeader>
                                           <AlertDialogTitle>Report Driver Delay?</AlertDialogTitle>
                                           <AlertDialogDescription>
                                               This will flag order <span className="font-mono font-bold">{order.id}</span> and notify the operations terminal that the driver, <span className="font-bold">{order.driverName}</span>, is late for pickup. Are you sure?
                                           </AlertDialogDescription>
                                       </AlertDialogHeader>
                                       <AlertDialogFooter>
                                           <AlertDialogCancel>Cancel</AlertDialogCancel>
                                           <AlertDialogAction onClick={() => onReportDelay(order.id, order.driverName || 'Unknown Driver')}>
                                               Yes, Report Delay
                                           </AlertDialogAction>
                                       </AlertDialogFooter>
                                   </AlertDialogContent>
                                </AlertDialog>
                            )}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}

export function WarehouseOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("pending");
  const [picklistOrder, setPicklistOrder] = useState<Order | null>(null);
  const [assignDriverOrder, setAssignDriverOrder] = useState<Order | null>(null);


  const fetchOrders = async (isInitialLoad = false) => {
    if (isInitialLoad) setIsLoading(true);
    try {
      const [allOrders, allDrivers] = await Promise.all([
          getOrders(),
          getDrivers(),
      ]);
      setOrders(allOrders.sort((a,b) => a.priorityScore - b.priorityScore));
      setDrivers(allDrivers);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      toast({ variant: "destructive", title: "Error", description: "Could not fetch data." });
    } finally {
      if (isInitialLoad) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(true);
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
    try {
        await updateOrderStatus(orderId, newStatus);
        toast({ title: "Order Updated", description: `Order ${orderId} has been moved to ${newStatus}.` });
        fetchOrders(); // Refresh data
    } catch (error) {
        toast({ variant: "destructive", title: "Update Failed", description: `Could not update order ${orderId}.` });
    }
  };

  const handleReportDelay = (orderId: string, driverName: string) => {
    // In a real app, this would call a service to create a formal report.
    // For this demo, a toast notification simulates sending the report.
    console.log(`Reporting delay for order ${orderId}, driver: ${driverName}`);
    toast({
        variant: "destructive",
        title: "Delay Reported",
        description: `Operations terminal has been notified about the delay for order ${orderId}.`
    });
  };

  const handleGeneratePicklist = (order: Order) => {
    setPicklistOrder(order);
  }

  const handleAssignDriver = (order: Order) => {
    setAssignDriverOrder(order);
  };

  const pendingOrders = orders.filter(o => o.status === 'Pending');
  const confirmedOrders = orders.filter(o => o.status === 'Confirmed');
  const readyForDispatchOrders = orders.filter(o => o.status === 'Ready for Dispatch');

  return (
    <>
    <div className="space-y-8">
        <div>
            <h1 className="text-3xl font-headline font-bold">Order Management</h1>
            <p className="text-muted-foreground">
                View, confirm, and process incoming orders from the sales terminal.
            </p>
        </div>

        <Card>
            <CardContent className="p-0">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <div className="p-4 border-b">
                        <TabsList>
                            <TabsTrigger value="pending">
                                <Hourglass className="mr-2" /> Pending ({pendingOrders.length})
                            </TabsTrigger>
                            <TabsTrigger value="confirmed">
                                <Check className="mr-2" /> Confirmed ({confirmedOrders.length})
                            </TabsTrigger>
                            <TabsTrigger value="ready">
                                <Truck className="mr-2" /> Ready for Dispatch ({readyForDispatchOrders.length})
                            </TabsTrigger>
                        </TabsList>
                    </div>
                    <ScrollArea className="h-[calc(100vh-280px)]">
                        <TabsContent value="pending" className="m-0">
                            <OrderTable orders={pendingOrders} drivers={drivers} isLoading={isLoading} onStatusChange={handleStatusChange} onReportDelay={handleReportDelay} onGeneratePicklist={handleGeneratePicklist} onAssignDriver={handleAssignDriver} currentTab="pending" />
                        </TabsContent>
                        <TabsContent value="confirmed" className="m-0">
                             <OrderTable orders={confirmedOrders} drivers={drivers} isLoading={isLoading} onStatusChange={handleStatusChange} onReportDelay={handleReportDelay} onGeneratePicklist={handleGeneratePicklist} onAssignDriver={handleAssignDriver} currentTab="confirmed" />
                        </TabsContent>
                        <TabsContent value="ready" className="m-0">
                            <OrderTable orders={readyForDispatchOrders} drivers={drivers} isLoading={isLoading} onStatusChange={handleStatusChange} onReportDelay={handleReportDelay} onGeneratePicklist={handleGeneratePicklist} onAssignDriver={handleAssignDriver} currentTab="ready" />
                        </TabsContent>
                    </ScrollArea>
                </Tabs>
            </CardContent>
        </Card>
    </div>
     {picklistOrder && (
        <PicklistDialog
            order={picklistOrder}
            open={!!picklistOrder}
            onOpenChange={(open) => {
                if (!open) {
                    setPicklistOrder(null);
                }
            }}
        />
     )}
     {assignDriverOrder && (
        <Dialog open={!!assignDriverOrder} onOpenChange={(open) => !open && setAssignDriverOrder(null)}>
            <AssignDriverDialog 
                order={assignDriverOrder} 
                drivers={drivers}
                onAssign={() => {
                    fetchOrders();
                    setAssignDriverOrder(null);
                }}
                onOpenChange={(open) => !open && setAssignDriverOrder(null)}
            />
        </Dialog>
     )}
    </>
  );
}
