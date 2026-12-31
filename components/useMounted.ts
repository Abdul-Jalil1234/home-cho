"use client";

import { useEffect, useState } from "react";

/** True after hydration, for values that only exist on the device. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
