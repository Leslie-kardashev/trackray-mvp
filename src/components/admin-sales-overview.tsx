
"use client";

import { useState, useEffect } from "react";
import { getOrders, getCustomers } from "@/lib/data-service";
import { DollarSign, Truck, Users, Package } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Renamed to AdminSalesOverview to be more specific
export function AdminSalesOverview() {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        newCustomers: 0,
        avgOrderValue: 0,
    });
    
    useEffect(() => {
        const fetchData = async () => {
            const [orders, customers] = await Promise.all([getOrders(), getCustomers()]);
            
            const totalRevenue = orders
                .filter(o => o.paymentStatus === 'Paid' && o.orderValue)
                .reduce((sum, o) => sum + (o.orderValue || 0), 0);

            const totalOrders = orders.length;
            
            const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

            // This is a placeholder since we don't have customer creation dates.
            // In a real app, you would filter customers by their creation date.
            const newCustomers = customers.length > 5 ? 5 : customers.length; 

            setStats({
                totalRevenue,
                totalOrders,
                newCustomers,
                avgOrderValue,
            });
        };

        fetchData();
        const interval = setInterval(fetchData, 10000); // Refresh stats every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const statCards = [
        { title: "Total Revenue (All Time)", value: `GHS ${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2})}`, icon: DollarSign },
        { title: "Total Orders", value: stats.totalOrders.toLocaleString(), icon: Package },
        { title: "New Customers (Month)", value: `+${stats.newCustomers}`, icon: Users },
        { title: "Avg. Order Value", value: `GHS ${stats.avgOrderValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2})}`, icon: Truck },
    ]

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat, index) => (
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
    );
}
