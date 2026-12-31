"use client";

import type { ReactNode } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider>
      {children}
      <Toaster position="bottom-right" richColors closeButton />
    </ClerkProvider>
  );
}
