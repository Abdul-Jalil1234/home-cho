"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/client-api";
import { formatDateTime } from "@/lib/dates";

type Item = { _id: string; title: string; message: string; link?: string; read?: boolean; createdAt: string };

export default function NotificationList() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    api<{ notifications: Item[] }>("/api/notifications", "GET")
      .then((d) => { setItems(d.notifications); setError(""); })
      .catch((e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const markRead = async (id?: string) => {
    await api("/api/notifications", "PATCH", { id }).catch((e: Error) => setError(e.message));
    load();
    window.dispatchEvent(new Event("notifications:changed"));
  };

  if (error) return <p role="alert" className="text-red-600">{error}</p>;
  if (!items) return <p role="status">Loading notifications...</p>;
  if (!items.length) return <EmptyState title="No notifications yet" />;
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => markRead()} className="text-sm font-semibold text-shop_light_green">Mark all as read</button>
      {items.map((n) => (
        <div key={n._id} className={`rounded-xl border p-4 ${n.read ? "bg-white" : "bg-shop_light_pink border-shop_light_green/40"}`}>
          <p className="font-semibold">{n.title}{!n.read && <span className="sr-only"> (unread)</span>}</p>
          <p className="text-sm text-light-color">{n.message}</p>
          <p className="mt-1 flex gap-4 text-xs text-light-color">
            {formatDateTime(n.createdAt)}
            {n.link && <Link href={n.link} onClick={() => markRead(n._id)} className="font-semibold text-shop_light_green">Open</Link>}
            {!n.read && <button type="button" onClick={() => markRead(n._id)} className="font-semibold">Mark read</button>}
          </p>
        </div>
      ))}
    </div>
  );
}
