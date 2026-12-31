"use client";

import { useEffect, useState } from "react";
import type { Dish } from "@/lib/types";

export function useDishes(ids: string[]) {
  const key = [...ids].sort().join(",");
  const [state, setState] = useState<{ dishes: Dish[]; loading: boolean; error: boolean }>({ dishes: [], loading: true, error: false });
  useEffect(() => {
    if (!key) return setState({ dishes: [], loading: false, error: false });
    const abort = new AbortController();
    fetch(`/api/dishes?ids=${key}`, { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { dishes: Dish[] }) => setState({ dishes: d.dishes, loading: false, error: false }))
      .catch(() => !abort.signal.aborted && setState({ dishes: [], loading: false, error: true }));
    return () => abort.abort();
  }, [key]);
  return state;
}
