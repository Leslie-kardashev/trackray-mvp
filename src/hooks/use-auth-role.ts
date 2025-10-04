
"use client";

import { useState, useEffect } from 'react';

export function useAuthRole() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    // This hook reads the role from localStorage.
    // This is a client-side mechanism for the demo.
    // In a real app, this would come from a secure auth context.
    const storedRole = localStorage.getItem('userRole');
    if (storedRole) {
      setRole(storedRole);
    }
  }, []);

  return role;
}
