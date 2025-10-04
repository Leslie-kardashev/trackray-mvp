
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [role, setRole] = React.useState("supervisor");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const roleName = role === 'supervisor' ? 'Warehouse Supervisor' : 'Warehouse Agent';
    toast({
      title: "Login Successful",
      description: `Redirecting to the ${roleName} dashboard...`,
    });
    
    // For this demo, we'll redirect based on the selected role.
    // The supervisor gets the main /warehouse dashboard, the agent gets the /warehouse/agent-view view.
    const path = role === 'supervisor' ? '/warehouse' : '/warehouse/agent-view';
    router.push(path);
  };

  return (
    <form onSubmit={handleLogin}>
      <Card className="w-full shadow-none border-none bg-transparent">
          <CardContent className="p-0 space-y-4">
              <div className="space-y-2">
                  <Label htmlFor="role">Agent Role</Label>
                  <Select value={role} onValueChange={setRole}>
                      <SelectTrigger id="role">
                          <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="supervisor">Warehouse Supervisor</SelectItem>
                          <SelectItem value="agent">Warehouse Agent</SelectItem>
                      </SelectContent>
                  </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="agentId">Agent ID</Label>
                <Input id="agentId" placeholder="Enter your Agent ID" required defaultValue={`AGENT-${role.toUpperCase()}-01`} key={role} />
              </div>
              <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="passcode">Passcode</Label>
                    <Link href="#" className="text-xs text-muted-foreground hover:text-primary">
                        Forgot Passcode?
                    </Link>
                  </div>
                <Input id="passcode" type="password" required defaultValue="password123" />
              </div>
          </CardContent>
          <CardFooter className="p-0 pt-6 flex-col items-stretch gap-4">
              <Button type="submit" className="w-full font-bold text-lg py-6">
                Sign In
              </Button>
              <p className="text-center text-xs text-muted-foreground">Select a role and use the default credentials.</p>
      </CardFooter>
    </Card>
    </form>
  );
}
