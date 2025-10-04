
"use client";

import { useState, useEffect } from "react";
import { getWarehouseAgents, getPermissionRequests, createWarehouseAgent } from "@/lib/data-service";
import { type WarehouseAgent, type PermissionRequest } from "@/lib/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { Users, ShieldQuestion, KeyRound, PlusCircle, RefreshCw } from "lucide-react";
import { Badge } from "./ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "./ui/input";

const agentSchema = z.object({
    name: z.string().min(2, "Full name is required."),
    email: z.string().email("A valid email is required."),
    phone: z.string().min(10, "A valid phone number is required."),
    branch: z.string().min(3, "Branch location is required."),
    agentId: z.string().min(1, "Agent ID must be generated."),
    passcode: z.string().min(8, "Passcode must be generated."),
});

type AgentFormValues = z.infer<typeof agentSchema>;

function CreateAgentDialog({ onAgentCreated }: { onAgentCreated: () => void }) {
    const [isDialogOpen, setDialogOpen] = useState(false);
    const { toast } = useToast();
    const form = useForm<AgentFormValues>({
        resolver: zodResolver(agentSchema),
        defaultValues: { name: "", email: "", phone: "", branch: "Accra Central Warehouse", agentId: "", passcode: "" },
    });

    const generateAgentId = () => {
        const prefix = "AGENT";
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        form.setValue("agentId", `${prefix}-${randomNum}`, { shouldValidate: true });
    };

    const generatePasscode = () => {
        const passcode = Math.random().toString(36).slice(-8);
        form.setValue("passcode", passcode, { shouldValidate: true });
    };

    const onSubmit = async (values: AgentFormValues) => {
        try {
            await createWarehouseAgent({
                name: values.name,
                email: values.email,
                phone: values.phone,
                branch: values.branch,
            });
            toast({
                title: "Agent Account Created",
                description: `${values.name} has been added. Agent ID and Passcode have been generated.`,
            });
            onAgentCreated();
            setDialogOpen(false);
            form.reset();
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Creation Failed",
                description: "Could not create the agent account.",
            });
        }
    };
    
    return (
        <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm"><PlusCircle className="mr-2" /> Create Agent</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Create New Agent Account</DialogTitle>
                    <DialogDescription>
                        Fill out the details below to create a new warehouse agent.
                    </DialogDescription>
                </DialogHeader>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                         <FormField control={form.control} name="name" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl><Input placeholder="e.g., John Doe" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="email" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl><Input type="email" placeholder="agent@thonket.com" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="phone" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl><Input placeholder="+233 24 123 4567" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                         <FormField control={form.control} name="branch" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Branch</FormLabel>
                            <FormControl><Input placeholder="e.g., Accra Central Warehouse" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <div className="grid grid-cols-2 gap-2">
                             <FormField control={form.control} name="agentId" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Agent ID</FormLabel>
                                    <div className="flex gap-2">
                                        <FormControl><Input readOnly {...field} /></FormControl>
                                        <Button type="button" variant="outline" size="icon" onClick={generateAgentId}><RefreshCw /></Button>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="passcode" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Passcode</FormLabel>
                                    <div className="flex gap-2">
                                        <FormControl><Input readOnly {...field} /></FormControl>
                                        <Button type="button" variant="outline" size="icon" onClick={generatePasscode}><RefreshCw /></Button>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>

                         <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
                            <Button type="submit">Create Account</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )

}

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
        <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
                 <Users className="w-5 h-5" />
                <CardTitle className="text-base font-semibold">
                    Agent Performance
                </CardTitle>
            </div>
            <CreateAgentDialog onAgentCreated={fetchData} />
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
