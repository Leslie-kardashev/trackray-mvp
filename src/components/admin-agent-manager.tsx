
"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "./ui/button";
import { PlusCircle } from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import { ScrollArea } from "./ui/scroll-area";

// Mock data for sales agents
const mockAgents = [
    { id: "AGENT-001", name: "Kwame Appiah", totalSales: 15200, orders: 42, status: "Active" },
    { id: "AGENT-002", name: "Adwoa Boateng", totalSales: 28500, orders: 68, status: "Active" },
    { id: "AGENT-003", name: "Femi Adebayo", totalSales: 9800, orders: 25, status: "Probation" },
    { id: "AGENT-004", name: "Esi Mensah", totalSales: 31250, orders: 75, status: "Active" },
];

export function AdminAgentManager() {
  const [agents, setAgents] = useState<typeof mockAgents>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // In a real app, this would fetch data from your backend.
    setIsLoading(true);
    setTimeout(() => {
      setAgents(mockAgents);
      setIsLoading(false);
    }, 1000);
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
            <div>
                <CardTitle className="font-headline text-2xl">Sales Agent Management</CardTitle>
                <CardDescription>Create new agent accounts and view their performance.</CardDescription>
            </div>
            <Button><PlusCircle className="mr-2" />Add New Agent</Button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
            <Table>
                <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                        <TableHead>Agent ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Total Sales (GHS)</TableHead>
                        <TableHead>Total Orders</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        Array.from({length: 4}).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                            </TableRow>
                        ))
                    ) : (
                        agents.map((agent) => (
                            <TableRow key={agent.id}>
                                <TableCell className="font-mono">{agent.id}</TableCell>
                                <TableCell className="font-medium">{agent.name}</TableCell>
                                <TableCell className="font-mono">{agent.totalSales.toLocaleString()}</TableCell>
                                <TableCell className="font-mono">{agent.orders}</TableCell>
                                <TableCell>{agent.status}</TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
