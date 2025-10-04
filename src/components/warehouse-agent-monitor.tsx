
"use client";

import { useState, useEffect } from "react";
import { getWarehouseAgents, getPermissionRequests } from "@/lib/data-service";
import { type WarehouseAgent, type PermissionRequest } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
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
import { Skeleton } from "./ui/skeleton";
import { ScrollArea } from "./ui/scroll-area";
import { Users, ShieldQuestion, KeyRound } from "lucide-react";
import { Badge } from "./ui/badge";

export function WarehouseAgentMonitor() {
  const [agents, setAgents] = useState<WarehouseAgent[]>([]);
  const [requests, setRequests] = useState<PermissionRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchData = async (isInitial = false) => {
    if (isInitial) setIsLoading(true);
    try {
      const [agentData, requestData] = await Promise.all([
        getWarehouseAgents(),
        getPermissionRequests(),
      ]);
      setAgents(agentData);
      setRequests(requestData);
    } catch (error) {
      console.error("Failed to fetch agent data:", error);
      toast({ variant: "destructive", title: "Error", description: "Could not fetch agent performance data." });
    } finally {
      if (isInitial) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData(true);
  }, []);

  const handleSendCode = (agentName: string) => {
    toast({
      title: "Permission Code Sent",
      description: `Code '123456' has been sent to ${agentName}.`,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <ShieldQuestion className="w-5 h-5 text-primary" />
            Permission Requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[120px]">
            <div className="space-y-3">
              {isLoading ? (
                <Skeleton className="h-16 w-full" />
              ) : requests.length > 0 ? (
                requests.map((req) => (
                  <div key={req.id} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                    <div>
                      <p className="text-sm font-medium">{req.agentName}</p>
                      <p className="text-xs text-muted-foreground">Requests permission to: <span className="font-semibold">{req.action}</span></p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleSendCode(req.agentName)}>
                      <KeyRound className="mr-2" /> Send Code
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No pending permission requests.</p>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Users className="w-5 h-5" />
            Agent Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[200px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agent</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Accuracy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 2 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    </TableRow>
                  ))
                ) : (
                  agents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell className="font-medium text-xs">{agent.name}</TableCell>
                      <TableCell className="text-xs">{agent.ordersPackedToday}</TableCell>
                      <TableCell className="text-xs">
                        <Badge variant={agent.pickingAccuracy > 98 ? 'default' : 'secondary'} className={agent.pickingAccuracy > 98 ? 'bg-green-600' : ''}>
                          {agent.pickingAccuracy.toFixed(1)}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
