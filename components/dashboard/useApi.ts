"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client-api";

/** Load JSON from an admin endpoint, with loading and error states. */
export function useApi<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    api<T>(url, "GET")
      .then((d) => { setData(d); setError(""); })
      .catch((e: Error) => setError(e.message));
  }, [url]);
  useEffect(reload, [reload]);
  return { data, error, reload };
}
