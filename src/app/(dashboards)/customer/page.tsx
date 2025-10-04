
"use client";

import { useState, useEffect } from "react";
import { getCustomers, getOrders } from "@/lib/data-service";
import { type Customer, type Order } from "@/lib/types";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, Search, BarChart2, ShoppingCart, DollarSign, TrendingUp, UserCheck } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";

const formatCurrency = (value: number) => `GHS ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-2 shadow-sm text-sm">
          <p className="font-bold mb-1">{label}</p>
          <p className="text-primary">{`Revenue: ${formatCurrency(payload[0].value)}`}</p>
        </div>
      );
    }
    return null;
};

function CustomerDetails({ customer, orders }: { customer: Customer & { totalOrders: number; totalRevenue: number; agent: string; }; orders: Order[] }) {
    
    const customerOrders = orders.filter(o => o.customerId === customer.id);

    const productFrequency = customerOrders
        .flatMap(o => o.items)
        .reduce((acc, item) => {
            acc[item.name] = (acc[item.name] || 0) + item.quantity;
            return acc;
        }, {} as { [key: string]: number });
    
    const topProducts = Object.entries(productFrequency)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3);
    
    const monthlyData = customerOrders.reduce((acc, order) => {
        const month = new Date(order.orderDate).toLocaleString('default', { month: 'short' });
        acc[month] = (acc[month] || 0) + (order.orderValue || 0);
        return acc;
    }, {} as {[key: string]: number});

    const chartData = Object.keys(monthlyData).map(month => ({ name: month, revenue: monthlyData[month] }));

    return (
        <Card className="sticky top-24">
            <CardHeader>
                <CardTitle>{customer.name}</CardTitle>
                <CardDescription>
                    {customer.customerType} | Handled by {customer.agent}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                        <h4 className="font-semibold text-muted-foreground flex items-center gap-2"><DollarSign className="w-4 h-4"/>Total Revenue</h4>
                        <p className="font-bold text-lg">{formatCurrency(customer.totalRevenue)}</p>
                    </div>
                     <div className="space-y-1">
                        <h4 className="font-semibold text-muted-foreground flex items-center gap-2"><ShoppingCart className="w-4 h-4"/>Total Orders</h4>
                        <p className="font-bold text-lg">{customer.totalOrders}</p>
                    </div>
                </div>
                
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base flex items-center gap-2"><BarChart2 />Monthly Revenue</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[200px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
                                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `GHS ${Number(value)/1000}k`}/>
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--accent))' }}/>
                                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                         <CardTitle className="text-base flex items-center gap-2"><ShoppingCart />Top Products</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {topProducts.length > 0 ? (
                             <ul className="space-y-2 text-sm">
                                {topProducts.map(([name, qty]) => (
                                    <li key={name} className="flex justify-between">
                                        <span>{name}</span>
                                        <span className="font-mono text-muted-foreground">{qty} units</span>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="text-sm text-muted-foreground">No order history to analyze.</p>}
                    </CardContent>
                </Card>

            </CardContent>
        </Card>
    )
}

function CustomerInsightsKPIs({ customers, orders }: { customers: any[], orders: any[] }) {
    const totalCustomers = customers.length;
    const totalRevenue = orders.reduce((sum, order) => sum + (order.orderValue || 0), 0);
    const avgRevenuePerCustomer = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

    const stats = [
        { title: "Total Customers", value: totalCustomers, icon: Users },
        { title: "Total Revenue", value: formatCurrency(totalRevenue), icon: DollarSign },
        { title: "Avg. Revenue / Customer", value: formatCurrency(avgRevenuePerCustomer), icon: TrendingUp },
    ]
    return (
        <div className="grid gap-4 md:grid-cols-3">
             {stats.map((stat, index) => (
                <Card key={index}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                        <stat.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <p className="text-xs text-muted-foreground">
                            {/* Comparison data can be added here */}
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}


export default function CustomerInsightsPage() {
  const [customers, setCustomers] = useState<(Customer & { totalOrders: number; totalRevenue: number; agent: string; })[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<(Customer & { totalOrders: number; totalRevenue: number; agent: string; }) | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [customersData, ordersData] = await Promise.all([getCustomers(), getOrders()]);
        
        const customerMetrics = customersData.map(customer => {
            const customerOrders = ordersData.filter(o => o.customerId === customer.id);
            const totalOrders = customerOrders.length;
            const totalRevenue = customerOrders.reduce((sum, order) => sum + (order.orderValue || 0), 0);
            
            // This is a placeholder for agent assignment logic
            const agent = "Agent Smith"; 

            return { ...customer, totalOrders, totalRevenue, agent };
        });

        const sortedCustomers = customerMetrics.sort((a,b) => b.totalRevenue - a.totalRevenue);
        setCustomers(sortedCustomers);
        setOrders(ordersData);

        if (sortedCustomers.length > 0) {
            setSelectedCustomer(sortedCustomers[0]);
        }
      } catch (error) {
        console.error("Failed to fetch customer insights:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(filter.toLowerCase()) ||
    c.id.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline font-bold flex items-center gap-2"><UserCheck /> Customer Insights</h1>
        <p className="text-muted-foreground">
          Analyze customer data to identify trends and boost sales performance.
        </p>
      </div>
      
      <CustomerInsightsKPIs customers={customers} orders={orders} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
            <Card>
                 <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle className="font-headline text-2xl">All Customers</CardTitle>
                         <div className="relative w-full max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name or ID..."
                                className="pl-8"
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <ScrollArea className="h-[calc(100vh-350px)]">
                        <Table>
                            <TableHeader className="sticky top-0 bg-card">
                                <TableRow>
                                    <TableHead>Customer</TableHead>
                                    <TableHead className="text-center">Total Orders</TableHead>
                                    <TableHead className="text-right">Total Revenue</TableHead>
                                    <TableHead>Agent</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? Array.from({length: 10}).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-4 w-32"/></TableCell>
                                        <TableCell><Skeleton className="h-4 w-16 mx-auto"/></TableCell>
                                        <TableCell><Skeleton className="h-4 w-24 ml-auto"/></TableCell>
                                        <TableCell><Skeleton className="h-4 w-24"/></TableCell>
                                    </TableRow>
                                )) : filteredCustomers.map(customer => (
                                    <TableRow 
                                        key={customer.id} 
                                        onClick={() => setSelectedCustomer(customer)}
                                        className="cursor-pointer"
                                        data-state={selectedCustomer?.id === customer.id ? 'selected' : 'unselected'}
                                    >
                                        <TableCell>
                                            <div className="font-medium">{customer.name}</div>
                                            <div className="text-xs text-muted-foreground font-mono">{customer.id}</div>
                                        </TableCell>
                                        <TableCell className="font-mono text-center">{customer.totalOrders}</TableCell>
                                        <TableCell className="font-mono text-right">{formatCurrency(customer.totalRevenue)}</TableCell>
                                        <TableCell>{customer.agent}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1">
             {selectedCustomer ? (
                <CustomerDetails customer={selectedCustomer} orders={orders} />
            ) : isLoading ? (
                <Card><CardHeader><Skeleton className="h-6 w-1/2"/></CardHeader><CardContent className="space-y-4"><Skeleton className="h-40 w-full"/><Skeleton className="h-40 w-full"/></CardContent></Card>
             ) : (
                <Card className="flex items-center justify-center h-96">
                    <p className="text-muted-foreground">No customer selected.</p>
                </Card>
             )}
        </div>
      </div>
    </div>
  );
}
