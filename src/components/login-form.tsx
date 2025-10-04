
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [role, setRole] = useState("sales");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would set the role in a global state/context here
    localStorage.setItem('userRole', role); 
    
    toast({
      title: "Login Successful",
      description: `Redirecting to the dashboard...`,
    });
    
    // Supervisors go to the admin dashboard, agents go to sales
    const redirectPath = role === 'admin' ? '/admin' : '/sales';
    router.push(redirectPath);
  };

  return (
    <form onSubmit={handleLogin}>
      <CardContent className="p-0 space-y-4">
        <div className="space-y-2">
            <Label htmlFor="role">Select Your Role</Label>
             <Select value={role} onValueChange={setRole}>
                <SelectTrigger id="role">
                    <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="sales">Sales Agent</SelectItem>
                    <SelectItem value="admin">Supervisor</SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="agentId">Agent ID</Label>
          <Input id="agentId" placeholder="Enter your Agent ID" required defaultValue="AGENT-001" />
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
          <p className="text-center text-xs text-muted-foreground">For demo purposes, select a role and use the default credentials.</p>
      </CardFooter>
    </form>
  );
}
