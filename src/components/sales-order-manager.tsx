
"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { getCustomers, getOrders, addOrder, getInventory, getOrderById } from "@/lib/data-service";
import { type Customer, type Order, type InventoryItem, type Location } from "@/lib/types";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "./ui/skeleton";
import { Badge } from "./ui/badge";
import { PlusCircle, FileText, Search } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { cn } from "@/lib/utils";
import { InvoiceDialog } from "./invoice-dialog";
import { Label } from "./ui/label";

const orderSchema = z.object({
  customerId: z.string({ required_error: "Please select a customer." }),
  items: z.array(z.object({
      itemId: z.string(),
      quantity: z.coerce.number().min(1),
  })).min(1, "Please add at least one item to the order."),
  destinationAddress: z.string().min(5, "A valid delivery address is required."),
  paymentMethod: z.enum(["Pay on Credit", "Paid"]),
}).refine(data => data.items.length > 0, {
    message: "Order must contain at least one item.",
    path: ["items"],
});

type OrderFormValues = z.infer<typeof orderSchema>;


function CreateOrderForm({ customers, inventory, onOrderCreated, closeDialog }: { customers: Customer[], inventory: InventoryItem[], onOrderCreated: () => void; closeDialog: () => void }) {
  const { toast } = useToast();
  const [selectedItems, setSelectedItems] = useState<{itemId: string, quantity: number, name: string, unitPrice: number}[]>([]);
  const [currentItem, setCurrentItem] = useState("");
  const [currentQuantity, setCurrentQuantity] = useState(1);
  
  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: { items: [], paymentMethod: "Paid" },
  });

  const selectedCustomerId = form.watch("customerId");
  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  useEffect(() => {
    if (selectedCustomer) {
        form.setValue("destinationAddress", selectedCustomer.location.address);
        if (selectedCustomer.customerType !== 'Business') {
            form.setValue("paymentMethod", "Paid");
        }
    }
  }, [selectedCustomer, form]);

  const handleAddItem = () => {
    if (!currentItem || currentQuantity <= 0) {
        toast({ variant: 'destructive', title: "Invalid Item", description: "Please select a valid item and quantity."});
        return;
    };
    const itemData = inventory.find(i => i.id === currentItem);
    if (!itemData) return;
    
    // Check if item is already added
    if (selectedItems.find(i => i.itemId === currentItem)) {
        toast({ variant: 'destructive', title: "Duplicate Item", description: "This item is already in the order. Please edit the quantity instead."});
        return;
    }

    setSelectedItems(prev => [...prev, { itemId: itemData.id, quantity: currentQuantity, name: itemData.name, unitPrice: itemData.unitCost }]);
    form.setValue("items", [...selectedItems, { itemId: itemData.id, quantity: currentQuantity, name: itemData.name, unitPrice: itemData.unitCost }].map(i => ({itemId: i.itemId, quantity: i.quantity})));
    setCurrentItem("");
    setCurrentQuantity(1);
  };
  
  const handleRemoveItem = (itemId: string) => {
    const newItems = selectedItems.filter(i => i.itemId !== itemId);
    setSelectedItems(newItems);
    form.setValue("items", newItems.map(i => ({itemId: i.itemId, quantity: i.quantity})));
  };

  const totalValue = selectedItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);

  async function onSubmit(values: OrderFormValues) {
    if (!selectedCustomer) {
        toast({ variant: "destructive", title: "Error", description: "Invalid customer selected." });
        return;
    }
    try {
      await addOrder({
        customerId: values.customerId,
        customerName: selectedCustomer.name,
        destination: { address: values.destinationAddress, coords: selectedCustomer.location.coords }, // Assuming coords are same for now
        items: selectedItems,
        paymentStatus: values.paymentMethod,
        orderValue: totalValue,
      });
      toast({ title: "Success", description: "New order has been created and sent to the warehouse." });
      onOrderCreated();
      form.reset();
      closeDialog();
    } catch (error) {
        console.log(error);
      toast({ variant: "destructive", title: "Error", description: "Could not create order." });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="customerId" render={({ field }) => (
            <FormItem>
                <FormLabel>Customer</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger><SelectValue placeholder="Select a customer" /></SelectTrigger></FormControl>
                <SelectContent><ScrollArea className="h-48">{customers.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({c.id})</SelectItem>)}</ScrollArea></SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )} />
             <FormField control={form.control} name="destinationAddress" render={({ field }) => (
                <FormItem>
                    <FormLabel>Delivery Address</FormLabel>
                    <FormControl><Input placeholder="Customer's delivery address" {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
        </div>
        
        <Card>
            <CardHeader className="p-4"><CardTitle className="text-base">Order Items</CardTitle></CardHeader>
            <CardContent className="p-4 space-y-4">
                 {selectedItems.length > 0 && (
                    <Table>
                        <TableHeader>
                            <TableRow><TableHead>Product</TableHead><TableHead>Qty</TableHead><TableHead>Subtotal</TableHead><TableHead></TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                            {selectedItems.map(item => (
                                <TableRow key={item.itemId}>
                                    <TableCell>{item.name}</TableCell>
                                    <TableCell>{item.quantity}</TableCell>
                                    <TableCell>GHS {(item.quantity * item.unitPrice).toFixed(2)}</TableCell>
                                    <TableCell><Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveItem(item.itemId)}>X</Button></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
                <div className="flex items-end gap-2">
                    <div className="flex-grow">
                        <Label>Product</Label>
                        <Select value={currentItem} onValueChange={setCurrentItem}>
                            <SelectTrigger><SelectValue placeholder="Select a product" /></SelectTrigger>
                            <SelectContent><ScrollArea className="h-48">{inventory.filter(i => i.quantity > 0).map(i => <SelectItem key={i.id} value={i.id}>{i.name} ({i.quantity} in stock)</SelectItem>)}</ScrollArea></SelectContent>
                        </Select>
                    </div>
                     <div>
                        <Label>Quantity</Label>
                        <Input type="number" value={currentQuantity} onChange={(e) => setCurrentQuantity(Number(e.target.value))} className="w-24" />
                    </div>
                    <Button type="button" variant="outline" onClick={handleAddItem}>Add</Button>
                </div>
                <FormMessage>{form.formState.errors.items?.message}</FormMessage>
            </CardContent>
            {totalValue > 0 && <CardFooter className="p-4 justify-end font-bold">Total: GHS {totalValue.toFixed(2)}</CardFooter>}
        </Card>

        <FormField control={form.control} name="paymentMethod" render={({ field }) => (
            <FormItem>
                <FormLabel>Payment Method</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select payment method" /></SelectTrigger></FormControl>
                    <SelectContent>
                        <SelectItem value="Paid">Paid (Mobile Money/Bank)</SelectItem>
                        <SelectItem value="Pay on Credit" disabled={selectedCustomer?.customerType !== 'Business'}>Pay on Credit (Businesses only)</SelectItem>
                    </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
        )} />
        
        <DialogFooter>
          <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
          <Button type="submit">Create Order</Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

const statusStyles: { [key in Order['status']]: string } = {
  'Pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
  'Confirmed': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
  'Ready for Dispatch': 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
  'Moving': 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300',
  'Delivered': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
  'Cancelled': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
  'Archived': 'bg-gray-100 text-gray-800 dark:bg-gray-900/50 dark:text-gray-300',
};

export function SalesOrderManager() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreateOrderDialogOpen, setCreateOrderDialogOpen] = useState(false);
    const [invoiceOrderId, setInvoiceOrderId] = useState<string | null>(null);


    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);
            const [ordersData, customersData, inventoryData] = await Promise.all([getOrders(), getCustomers(), getInventory()]);
            setOrders(ordersData.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()));
            setCustomers(customersData);
            setInventory(inventoryData);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        const intervalId = setInterval(fetchData, 5000); // Poll for new orders
        return () => clearInterval(intervalId);
    }, [fetchData]);

    const handleGenerateInvoice = (orderId: string) => {
        setInvoiceOrderId(orderId);
    }

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
            <div>
                <CardTitle className="font-headline text-2xl">Orders</CardTitle>
                <CardDescription>Create new orders for customers and track their status.</CardDescription>
            </div>
             <Dialog open={isCreateOrderDialogOpen} onOpenChange={setCreateOrderDialogOpen}>
              <DialogTrigger asChild>
                <Button><PlusCircle className="mr-2" />Create New Order</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px]">
                <DialogHeader>
                  <DialogTitle>Create New Customer Order</DialogTitle>
                  <DialogDescription>Select customer, add products, and submit to the warehouse.</DialogDescription>
                </DialogHeader>
                <CreateOrderForm customers={customers} inventory={inventory} onOrderCreated={fetchData} closeDialog={() => setCreateOrderDialogOpen(false)} />
              </DialogContent>
            </Dialog>
        </div>
      </CardHeader>
      <CardContent>
         <ScrollArea className="h-[400px]">
            <Table>
                <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Assigned Driver</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                     {isLoading ? (
                        Array.from({length: 5}).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                            </TableRow>
                        ))
                    ) : (
                        orders.map((order) => (
                            <TableRow key={order.id}>
                                <TableCell className="font-mono">{order.id}</TableCell>
                                <TableCell className="font-medium">{order.customerName}</TableCell>
                                <TableCell className="font-mono">GHS {order.orderValue?.toFixed(2)}</TableCell>
                                <TableCell>{order.driverName || "N/A"}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={cn("border-0 font-semibold", statusStyles[order.status])}>
                                        {order.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="outline" size="sm" onClick={() => handleGenerateInvoice(order.id)}>
                                        <FileText className="mr-2 h-4 w-4" />
                                        Invoice
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </ScrollArea>
      </CardContent>
    </Card>
    
    {invoiceOrderId && (
        <InvoiceDialog
            orderId={invoiceOrderId}
            open={!!invoiceOrderId}
            onOpenChange={(open) => {
                if (!open) {
                    setInvoiceOrderId(null);
                }
            }}
        />
     )}
    </>
  );
}
